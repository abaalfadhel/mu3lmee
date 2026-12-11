import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([lenBuf, combined, crcBuf]);
}

function generateMadrasatiPng(size, maskable = false) {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  const pad = maskable ? 0.16 : 0.06;
  const cx = size / 2;
  const cy = size / 2;

  for (let y = 0; y < size; y++) {
    const rowOffset = y * stride;
    raw[rowOffset] = 0; // filter type 0
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      // Sky blue gradient background
      let r = Math.round(2 + (14 - 2) * nx);
      let g = Math.round(132 + (165 - 132) * ny);
      let b = Math.round(199 + (233 - 199) * ((nx + ny) * 0.5));
      const a = 255;

      // Normalized coords inside safe zone [-1, 1]
      const sx = (nx - 0.5) / (0.5 - pad);
      const sy = (ny - 0.5) / (0.5 - pad);
      const dist = Math.hypot(sx, sy);

      // Soft inner halo
      if (dist < 0.85) {
        r = Math.min(255, r + 22);
        g = Math.min(255, g + 26);
        b = Math.min(255, b + 20);
      }

      // Open book shape in lower-middle
      const inBookX = Math.abs(sx) < 0.68;
      const bookCurve = 0.08 * Math.cos((sx / 0.68) * Math.PI);
      const inBookY = sy > -0.15 + bookCurve && sy < 0.56 + bookCurve;
      if (inBookX && inBookY) {
        if (Math.abs(sx) < 0.025) {
          r = 186;
          g = 230;
          b = 253;
        } else {
          r = 255;
          g = 255;
          b = 255;
          // Colored lines on book pages
          const lineBand = Math.abs(((sy - bookCurve + 0.05) * 10) % 2 - 1);
          if (lineBand < 0.22 && Math.abs(sx) > 0.1 && Math.abs(sx) < 0.55 && sy < 0.44) {
            if (sx < 0) {
              r = 2; g = 132; b = 199;
            } else {
              r = 249; g = 115; b = 22;
            }
          }
        }
      }

      // Golden star emblem above book
      const starDx = sx;
      const starDy = sy + 0.44;
      const starR = Math.hypot(starDx, starDy);
      const starAngle = Math.atan2(starDy, starDx);
      const starRadiusAtAngle = 0.21 + 0.09 * Math.cos(starAngle * 5 - Math.PI / 2);
      if (starR < starRadiusAtAngle) {
        r = 250;
        g = 204;
        b = 21;
      }

      const px = rowOffset + 1 + x * 4;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = a;
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const pubDir = path.resolve('public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'pwa-192x192.png'), generateMadrasatiPng(192, false));
fs.writeFileSync(path.join(pubDir, 'pwa-512x512.png'), generateMadrasatiPng(512, false));
fs.writeFileSync(path.join(pubDir, 'pwa-maskable-512x512.png'), generateMadrasatiPng(512, true));
fs.writeFileSync(path.join(pubDir, 'apple-touch-icon.png'), generateMadrasatiPng(180, false));
console.log('Generated PWA PNG icons successfully.');
