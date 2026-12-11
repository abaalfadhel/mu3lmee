import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Track active key so that if the user updates GEMINI_API_KEY in Settings > Secrets,
// any free-tier quota cooldowns reset automatically.
let lastSeenApiKey = '';
let ttsCooldownUntil = 0;
let musicCooldownUntil = 0;
let videoCooldownUntil = 0;

// In-memory LRU cache for generated TTS clips to conserve API quota across sessions
const MAX_TTS_CACHE_ENTRIES = 250;
const serverTtsCache = new Map<string, string>();

function setServerTtsCache(key: string, audioDataUrl: string): void {
  if (serverTtsCache.has(key)) {
    serverTtsCache.delete(key);
  } else if (serverTtsCache.size >= MAX_TTS_CACHE_ENTRIES) {
    const oldestKey = serverTtsCache.keys().next().value;
    if (oldestKey) serverTtsCache.delete(oldestKey);
  }
  serverTtsCache.set(key, audioDataUrl);
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (apiKey !== lastSeenApiKey) {
    lastSeenApiKey = apiKey;
    ttsCooldownUntil = 0;
    musicCooldownUntil = 0;
    videoCooldownUntil = 0;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Extracts a retry cooldown window (in ms) from Gemini 429 / quota / auth errors
 * so the server stops hammering a rate-limited endpoint and switches cleanly to local fallbacks.
 */
function computeCooldownMs(error: unknown, defaultMs = 90_000): {
  isQuotaOrAuth: boolean;
  cooldownMs: number;
} {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  const isQuota =
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('Quota exceeded');
  const isAuthOrNotFound =
    raw.includes('403') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('404') ||
    raw.includes('NOT_FOUND');

  if (!isQuota && !isAuthOrNotFound) {
    return { isQuotaOrAuth: false, cooldownMs: 15_000 };
  }

  // Match "retryDelay":"57s" or "retry in 57.5s"
  const secMatch =
    raw.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/) ||
    raw.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
  if (secMatch) {
    const seconds = Math.ceil(Number(secMatch[1]));
    if (Number.isFinite(seconds) && seconds > 0) {
      return {
        isQuotaOrAuth: true,
        cooldownMs: Math.min(Math.max(seconds * 1000, 30_000), 3_600_000),
      };
    }
  }

  // If daily free-tier quota is exhausted ("PerDay" or "h" in retry), pause for 30 minutes
  if (raw.includes('PerDay') || /retry in\s+\d+h/i.test(raw)) {
    return { isQuotaOrAuth: true, cooldownMs: 30 * 60 * 1000 };
  }

  return { isQuotaOrAuth: true, cooldownMs: defaultMs };
}

/**
 * Wraps raw 16-bit mono 24kHz PCM bytes in a standard 44-byte RIFF WAV header
 * ONLY when the upstream response does not already include a RIFF WAV header.
 */
function ensureWavBase64(audioBase64: string, mimeType = '', sampleRate = 24000): string {
  const rawBuffer = Buffer.from(audioBase64, 'base64');
  const hasRiffHeader =
    rawBuffer.length >= 12 &&
    rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    rawBuffer.subarray(8, 12).toString('ascii') === 'WAVE';

  if (hasRiffHeader || mimeType.toLowerCase().includes('wav')) {
    return audioBase64;
  }

  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + rawBuffer.length, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16); // PCM chunk size
  wavHeader.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(rawBuffer.length, 40);

  return Buffer.concat([wavHeader, rawBuffer]).toString('base64');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '16mb' }));

  // 1. Expressive Kid-Friendly Arabic/English TTS Proxy (gemini-3.8-flash-lite-tts)
  app.post('/api/tts', async (req, res) => {
    try {
      const { text, voiceName = 'Kore' } = req.body as {
        text?: string;
        voiceName?: string;
      };
      if (!text || typeof text !== 'string') {
        res.status(400).json({ error: 'النص الصوتي مطلوب.' });
        return;
      }

      const cleanText = text.trim().slice(0, 600);
      const cacheKey = `${voiceName}:${cleanText}`;
      const cachedWav = serverTtsCache.get(cacheKey);
      if (cachedWav) {
        res.json({ audioDataUrl: cachedWav, cached: true });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(200).json({
          fallback: true,
          reason: 'NO_API_KEY',
          retryAfterMs: 300_000,
        });
        return;
      }

      const now = Date.now();
      if (now < ttsCooldownUntil) {
        res.status(200).json({
          fallback: true,
          reason: 'QUOTA_COOLDOWN',
          retryAfterMs: ttsCooldownUntil - now,
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style:
                    'Warm, cheerful, clear, encouraging first-grade teacher speaking gently to a 6-year-old child',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      });

      const inlineData =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inlineData?.data) {
        res.status(200).json({
          fallback: true,
          reason: 'EMPTY_TTS_AUDIO',
          retryAfterMs: 15_000,
        });
        return;
      }

      const wavBase64 = ensureWavBase64(
        inlineData.data,
        inlineData.mimeType || '',
        24000
      );
      const wavDataUrl = `data:audio/wav;base64,${wavBase64}`;
      setServerTtsCache(cacheKey, wavDataUrl);

      res.json({ audioDataUrl: wavDataUrl });
    } catch (error) {
      const { cooldownMs } = computeCooldownMs(error, 120_000);
      ttsCooldownUntil = Date.now() + cooldownMs;
      console.log(
        `[MADRASATI Audio] Switching to instant browser speech synthesis for ${Math.round(
          cooldownMs / 1000
        )}s (cloud TTS quota/availability).`
      );
      res.status(200).json({
        fallback: true,
        reason: 'QUOTA_EXCEEDED',
        retryAfterMs: cooldownMs,
      });
    }
  });

  // 2. Educational Kids Song Generation Proxy (Lyria 3 Clip / Pro)
  app.post('/api/music', async (req, res) => {
    try {
      const { prompt, mode = 'clip' } = req.body as {
        prompt?: string;
        mode?: 'clip' | 'full';
      };

      const ai = getGenAIClient();
      if (!ai || Date.now() < musicCooldownUntil) {
        res.status(200).json({
          fallbackSynth: true,
          lyrics:
            'مدرستي يا بيت النور .. فيها الفرحة والسرور\nنقرا بـابـا ومـامـا .. ونغني أحلى السطور!',
          message: 'تم تفعيل الملحن الصوتي الفوري داخل المتصفح.',
        });
        return;
      }

      const targetModel =
        mode === 'full' ? 'lyria-3-pro-preview' : 'lyria-3-clip-preview';

      const response = await ai.models.generateContentStream({
        model: targetModel,
        contents: `ألف أنشودة أطفال تعليمية عربية مبهجة ولطيفة وإيقاعية لصف الأول الابتدائي حول: ${(
          prompt || 'حب المدرسة والقراءة'
        ).slice(0, 400)}`,
      });

      let audioBase64 = '';
      let audioMimeType = 'audio/mpeg';
      let lyrics = '';

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts ?? [];
        for (const part of parts) {
          if (part.inlineData?.data) {
            audioBase64 += part.inlineData.data;
            if (part.inlineData.mimeType) {
              audioMimeType = part.inlineData.mimeType;
            }
          } else if (part.text) {
            lyrics += part.text;
          }
        }
      }

      if (!audioBase64) {
        res.status(200).json({
          fallbackSynth: true,
          lyrics:
            lyrics ||
            'مدرستي يا مدرستي .. فيها أقرأ قصتي\nأتعلم حرفي ورقمي .. وأحلق نحو القمة!',
        });
        return;
      }

      res.json({
        audioDataUrl: `data:${audioMimeType};base64,${audioBase64}`,
        lyrics: lyrics || 'مدرستي الحلوة تجمعنا .. بالعلم النافع ترفعنا!',
      });
    } catch (error) {
      const { cooldownMs } = computeCooldownMs(error, 120_000);
      musicCooldownUntil = Date.now() + cooldownMs;
      console.log(
        `[MADRASATI Music] Using built-in classroom melody synthesizer (${Math.round(
          cooldownMs / 1000
        )}s cooldown).`
      );
      res.status(200).json({
        fallbackSynth: true,
        lyrics:
          'مدرستي يا بيت النور .. فيها الفرحة والسرور\nنقرا بـابـا ومـامـا .. ونغني أحلى السطور!',
      });
    }
  });

  // 3. Kid's Drawing / Photo-to-Cartoon Video Proxy (gemini-omni-1.1-flash via Interactions API)
  app.post('/api/video', async (req, res) => {
    try {
      const {
        imageBase64,
        mimeType = 'image/png',
        prompt = 'حرك هذه الرسمة الطفولية بأسلوب كرتوني مبهج وملون ولطيف للأطفال',
        aspectRatio = '16:9',
      } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        prompt?: string;
        aspectRatio?: '16:9' | '9:16';
      };

      if (!imageBase64) {
        res.status(400).json({ error: 'يرجى رسم لوحة أو اختيار صورة أولاً.' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai || Date.now() < videoCooldownUntil) {
        res.status(200).json({
          fallbackAnimation: true,
          message: 'تم تشغيل التحريك الكرتوني التفاعلي المحلي لرسمتك!',
        });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
      const interactionsApi = (
        ai as unknown as {
          interactions?: {
            create: (
              args: Record<string, unknown>
            ) => Promise<Record<string, unknown>>;
            get: (id: string) => Promise<Record<string, unknown>>;
          };
        }
      ).interactions;

      if (!interactionsApi) {
        res.status(200).json({
          fallbackAnimation: true,
          message: 'تم تشغيل التحريك الكرتوني التفاعلي المحلي لرسمتك!',
        });
        return;
      }

      let interaction = await interactionsApi.create({
        model: 'gemini-omni-1.1-flash',
        input: [
          {
            type: 'text',
            text: `Animate this child's educational drawing into a joyful, safe, colorful 3D cartoon clip: ${prompt.slice(0, 300)}`,
          },
          {
            type: 'image',
            data: cleanBase64,
            mime_type: mimeType,
          },
        ],
        response_modalities: ['video'],
        generation_config: {
          video_config: {
            aspect_ratio: aspectRatio === '9:16' ? '9:16' : '16:9',
            duration_seconds: 6,
            resolution: '720p',
          },
        },
        background: true,
      });

      let attempts = 0;
      while (
        interaction &&
        interaction.status !== 'completed' &&
        interaction.status !== 'failed' &&
        attempts < 28
      ) {
        await new Promise((resolve) => setTimeout(resolve, 4000));
        interaction = await interactionsApi.get(String(interaction.id));
        attempts++;
      }

      const outputs =
        (interaction?.outputs as Array<Record<string, unknown>>) || [];
      const videoOutput = outputs.find((o) => o.type === 'video');
      if (videoOutput?.data) {
        const outMime = String(videoOutput.mime_type || 'video/mp4');
        res.json({
          videoDataUrl: `data:${outMime};base64,${String(videoOutput.data)}`,
        });
        return;
      }

      res.status(200).json({
        fallbackAnimation: true,
        message: 'تم تجهيز العرض الكرتوني المتحرك لرسمتك بنجاح!',
      });
    } catch (error) {
      const { cooldownMs } = computeCooldownMs(error, 120_000);
      videoCooldownUntil = Date.now() + cooldownMs;
      console.log(
        `[MADRASATI Video] Using interactive cartoon stage animation (${Math.round(
          cooldownMs / 1000
        )}s cooldown).`
      );
      res.status(200).json({
        fallbackAnimation: true,
        message: 'تم تجهيز العرض الكرتوني المتحرك لرسمتك بنجاح!',
      });
    }
  });

  // 4. PubChem 3D SDF Proxy for Science Molecule Lab (avoids CORS issues)
  app.get('/api/science/pubchem/:cid', async (req, res) => {
    try {
      const cid = Number(req.params.cid);
      if (!Number.isInteger(cid) || cid <= 0) {
        res.status(400).send('Invalid CID');
        return;
      }
      const upstream = await fetch(
        `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/SDF?record_type=3d`
      );
      if (!upstream.ok) {
        res.status(upstream.status).send('Upstream structure not found');
        return;
      }
      const sdfText = await upstream.text();
      res.type('chemical/x-mdl-sdfile').send(sdfText);
    } catch (err) {
      res.status(502).send(err instanceof Error ? err.message : 'Fetch failed');
    }
  });

  // Vite Middleware in Development / Static Dist in Production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MADRASATI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
