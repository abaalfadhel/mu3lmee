import { useEffect, useRef, useState } from 'react';
import * as $3Dmol from '3dmol';
import SmilesDrawer from 'smiles-drawer';
import {
  Atom,
  ExternalLink,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { audioService } from '../../services/audioService';

interface BioMoleculeLabProps {
  initialMoleculeId?: string;
  onClose: () => void;
}

interface MoleculeSpecimen {
  id: string;
  arabicTitle: string;
  englishName: string;
  bookConnection: string;
  kidExplanation: string;
  kind: 'pubchem' | 'pdb' | 'alphafold';
  cid?: number;
  smiles?: string;
  pdbId?: string;
  uniprotId?: string;
  provenanceLabel: string;
  provenanceUrl: string;
  fallbackSdf?: string;
}

const SPECIMENS: MoleculeSpecimen[] = [
  {
    id: 'water_h2o',
    arabicTitle: 'جزيء الماء النقي (H₂O)',
    englishName: 'Water Molecule',
    bookConnection: 'كتاب العلوم — احتياجات الكائنات الحية (ص26) والبيئة المائية (ص92)',
    kidExplanation:
      'يتكون كل جزيء ماء من ذرة أوكسجين حمراء تمسك بذرتي هيدروجين! الماء سر حياة الإنسان والنبات والحيوان.',
    kind: 'pubchem',
    cid: 962,
    smiles: 'O',
    provenanceLabel: 'PubChem 3D Conformer • CID 962',
    provenanceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/962',
    fallbackSdf: `962
  Madrasati3D

  3  2  0  0  0  0  0  0  0  0999 V2000
    0.0000    0.0000    0.1173 O   0  0  0  0  0  0  0  0  0  0  0  0
    0.7572    0.0000   -0.4692 H   0  0  0  0  0  0  0  0  0  0  0  0
   -0.7572    0.0000   -0.4692 H   0  0  0  0  0  0  0  0  0  0  0  0
  1  2  1  0  0  0  0
  1  3  1  0  0  0  0
M  END`,
  },
  {
    id: 'glucose_plant',
    arabicTitle: 'سكر الجلوكوز في غذاء النبات (C₆H₁₂O₆)',
    englishName: 'D-Glucose',
    bookConnection: 'كتاب العلوم — صنع النبات لغذائه ونمو النباتات (ص36)',
    kidExplanation:
      'يصنع النبات الأخضر غذاءه (الجلوكوز) باستخدام ضوء الشمس والماء والهواء ليمنحنا الطاقة والفواكه اللذيذة!',
    kind: 'pubchem',
    cid: 5793,
    smiles: 'C(C1C(C(C(C(O1)O)O)O)O)O',
    provenanceLabel: 'PubChem 3D Conformer • CID 5793',
    provenanceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/5793',
  },
  {
    id: 'vitamin_c',
    arabicTitle: 'فيتامين سي في البرتقال (Vitamin C)',
    englishName: 'Ascorbic Acid',
    bookConnection: 'كتاب العلوم — الغذاء الصحي وفصل الشتاء (ص186)',
    kidExplanation:
      'يوجد فيتامين C في البرتقال والليمون العراقي، وهو يساعد جسمنا على البقاء قوياً ونشيطاً في فصل الشتاء!',
    kind: 'pubchem',
    cid: 54670067,
    smiles: 'C(C(C1C(=C(C(=O)O1)O)O)O)O',
    provenanceLabel: 'PubChem 3D Conformer • CID 54670067',
    provenanceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/54670067',
  },
  {
    id: 'chlorophyll_leaf',
    arabicTitle: 'مركب البناء الضوئي في الورقة الخضراء',
    englishName: 'Photosystem Light-Harvesting Complex',
    bookConnection: 'كتاب العلوم — أجزاء النبات والأوراق الخضراء (ص58)',
    kidExplanation:
      'هذا البروتين العجيب داخل الورقة الخضراء يلتقط أشعة الشمس الذهبية ليحولها إلى طاقة وحياة!',
    kind: 'pdb',
    pdbId: '1RWT',
    provenanceLabel: 'RCSB Protein Data Bank • PDB 1RWT (Experimental Crystal Structure)',
    provenanceUrl: 'https://www.rcsb.org/structure/1RWT',
  },
  {
    id: 'hemoglobin_blood',
    arabicTitle: 'بروتين الهيموغلوبين ناقل الأوكسجين في جسمنا',
    englishName: 'Human Hemoglobin Subunit Alpha (AlphaFold)',
    bookConnection: 'كتاب العلوم — جسم الإنسان والتنفس والحواس (ص74)',
    kidExplanation:
      'عندما نتنفس الهواء النقي بأنفنا، يحمل هذا البروتين الذكي الأوكسجين إلى كل جزء من جسمنا!',
    kind: 'alphafold',
    uniprotId: 'P69905',
    provenanceLabel: 'AlphaFold Protein Structure Database • UniProt P69905 (Predicted Structure)',
    provenanceUrl: 'https://alphafold.ebi.ac.uk/entry/P69905',
  },
];

export function BioMoleculeLab({ initialMoleculeId, onClose }: BioMoleculeLabProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialMoleculeId && SPECIMENS.some((s) => s.id === initialMoleculeId)
      ? initialMoleculeId
      : SPECIMENS[0].id
  );
  const [loading3d, setLoading3d] = useState<boolean>(true);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const viewerHostRef = useRef<HTMLDivElement | null>(null);
  const viewerInstanceRef = useRef<$3Dmol.GLViewer | null>(null);
  const smilesCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const specimen = SPECIMENS.find((s) => s.id === selectedId) || SPECIMENS[0];

  // Render 3D Molecular / Protein Structure via 3Dmol.js
  useEffect(() => {
    const host = viewerHostRef.current;
    if (!host) return;

    let cancelled = false;
    setLoading3d(true);
    setStatusNote(null);

    host.innerHTML = '';
    const viewer = $3Dmol.createViewer(host, {
      backgroundColor: '#0F172A',
    });
    viewerInstanceRef.current = viewer;

    const loadStructure = async () => {
      try {
        if (specimen.kind === 'pubchem' && specimen.cid) {
          let sdf = '';
          try {
            const res = await fetch(`/api/science/pubchem/${specimen.cid}`);
            if (res.ok) {
              sdf = await res.text();
            }
          } catch {
            // Fallback to embedded SDF if offline
          }
          if (!sdf && specimen.fallbackSdf) {
            sdf = specimen.fallbackSdf;
          }
          if (cancelled) return;
          if (sdf) {
            viewer.addModel(sdf, 'sdf');
            viewer.setStyle({}, { stick: { radius: 0.2 }, sphere: { scale: 0.34 } });
            viewer.zoomTo();
            viewer.spin('y', 0.8);
            viewer.render();
          } else {
            setStatusNote('تعذر تحميل المجسم السحابي حالياً — تأكد من الاتصال بالإنترنت.');
          }
        } else if (specimen.kind === 'pdb' && specimen.pdbId) {
          const res = await fetch(`https://files.rcsb.org/download/${specimen.pdbId}.pdb`);
          if (!res.ok) throw new Error('PDB fetch error');
          const pdbText = await res.text();
          if (cancelled) return;
          viewer.addModel(pdbText, 'pdb');
          viewer.setStyle({}, { cartoon: { color: 'spectrum' } });
          viewer.zoomTo();
          viewer.spin('y', 0.6);
          viewer.render();
        } else if (specimen.kind === 'alphafold' && specimen.uniprotId) {
          const metaRes = await fetch(
            `https://alphafold.ebi.ac.uk/api/prediction/${specimen.uniprotId}`
          );
          if (!metaRes.ok) throw new Error('AlphaFold API error');
          const entries = (await metaRes.json()) as Array<{ pdbUrl?: string }>;
          const pdbUrl = entries[0]?.pdbUrl;
          if (!pdbUrl) throw new Error('No AlphaFold PDB URL');
          const pdbRes = await fetch(pdbUrl);
          const pdbText = await pdbRes.text();
          if (cancelled) return;
          viewer.addModel(pdbText, 'pdb');
          // Color by canonical 4-band AlphaFold pLDDT confidence stored in B-factor
          viewer.setStyle(
            {},
            {
              cartoon: {
                colorfunc: (atom: { b?: number }) => {
                  const score = atom.b ?? 75;
                  if (score > 90) return '#0053D6';
                  if (score > 70) return '#65CBF3';
                  if (score > 50) return '#FFDB13';
                  return '#FF7D45';
                },
              },
            }
          );
          viewer.zoomTo();
          viewer.spin('y', 0.6);
          viewer.render();
        }
      } catch {
        if (!cancelled) {
          setStatusNote('يتطلب جلب تراكيب البروتينات الكبيرة اتصالاً بالإنترنت (جزيء الماء يعمل دون إنترنت!).');
        }
      } finally {
        if (!cancelled) setLoading3d(false);
      }
    };

    void loadStructure();

    const handleResize = () => {
      viewer.resize();
      viewer.render();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      viewer.clear();
    };
  }, [specimen]);

  // Render 2D Chemical Structure Diagram via SmilesDrawer when SMILES is present
  useEffect(() => {
    const canvas = smilesCanvasRef.current;
    if (!canvas || !specimen.smiles) return;
    try {
      const drawer = new SmilesDrawer.SmiDrawer({
        width: 200,
        height: 130,
      });
      drawer.draw(specimen.smiles, canvas, 'light');
    } catch {
      // Safe fallback
    }
  }, [specimen.smiles]);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950/92 text-white flex flex-col overflow-y-auto"
    >
      {/* Header */}
      <header className="bg-slate-900 border-b-2 border-emerald-500/40 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300">
            <Atom className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-emerald-300">
              مختبر الجزيئات والعلوم ثلاثي الأبعاد
            </h2>
            <p className="text-xs text-slate-300">
              إثراء بصري تفاعلي مرتبط بدروس كتاب العلوم للصف الأول الابتدائي
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioService.stopSpeech();
            onClose();
          }}
          className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-sm font-extrabold border border-slate-700 cursor-pointer"
        >
          <X className="h-4 w-4 text-rose-400" />
          <span>إغلاق المختبر</span>
        </button>
      </header>

      <div className="mx-auto max-w-6xl w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Specimen Selector & Kid-Friendly Explanation */}
        <div className="space-y-4">
          <p className="text-xs font-extrabold text-emerald-300">اختر العينة العلمية لاستكشافها:</p>
          <div className="space-y-2">
            {SPECIMENS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  audioService.playSfx('click');
                  setSelectedId(item.id);
                }}
                className={`w-full text-right rounded-2xl p-3.5 border-2 transition cursor-pointer ${
                  specimen.id === item.id
                    ? 'bg-emerald-600/30 border-emerald-400 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                }`}
              >
                <div className="font-extrabold text-sm">{item.arabicTitle}</div>
                <div className="text-[11px] text-emerald-200/80 mt-0.5">{item.bookConnection}</div>
              </button>
            ))}
          </div>

          {/* 2D Chemical Structure Card (SmilesDrawer) */}
          {specimen.smiles && (
            <div className="rounded-3xl bg-white text-slate-900 p-4 text-center space-y-2">
              <p className="text-xs font-extrabold text-slate-600">
                الرسم الكيميائي ثنائي الأبعاد ({specimen.englishName})
              </p>
              <canvas
                ref={smilesCanvasRef}
                width={200}
                height={130}
                className="mx-auto"
              />
            </div>
          )}
        </div>

        {/* 3D Interactive Viewport + Provenance */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="relative h-88 sm:h-104 w-full rounded-3xl bg-slate-900 border-2 border-slate-700 overflow-hidden shadow-2xl">
            <div ref={viewerHostRef} className="w-full h-full relative" />

            {loading3d && (
              <div className="absolute inset-0 bg-slate-950/75 flex items-center justify-center text-sm font-extrabold text-emerald-300">
                جاري بناء المجسم الجزيئي ثلاثي الأبعاد...
              </div>
            )}

            {statusNote && (
              <div className="absolute bottom-3 inset-x-3 rounded-2xl bg-amber-400 text-slate-950 px-4 py-2 text-xs font-extrabold text-center">
                {statusNote}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                viewerInstanceRef.current?.zoomTo();
                viewerInstanceRef.current?.render();
              }}
              className="absolute top-3 left-3 z-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 px-3 py-1.5 text-xs font-bold border border-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>توسيط المجسم</span>
            </button>
          </div>

          {/* Canonical 4-Band AlphaFold pLDDT Confidence Legend when viewing AlphaFold structure */}
          {specimen.kind === 'alphafold' && (
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3.5 text-xs space-y-2">
              <p className="font-extrabold text-sky-300">
                مفتاح درجة الثقة التنبؤية لبنية البروتين (AlphaFold pLDDT):
              </p>
              <div className="flex flex-wrap gap-3 font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm inline-block" style={{ backgroundColor: '#0053D6' }} />
                  عالية جداً (&gt;90)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm inline-block" style={{ backgroundColor: '#65CBF3' }} />
                  واثقة (70–90)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm inline-block" style={{ backgroundColor: '#FFDB13' }} />
                  منخفضة (50–70)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm inline-block" style={{ backgroundColor: '#FF7D45' }} />
                  مرنة جداً (&lt;50)
                </span>
              </div>
            </div>
          )}

          {/* Kid Explanation + Audio + Scientific Provenance Citation */}
          <div className="rounded-3xl bg-slate-900 border-2 border-emerald-500/40 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-amber-300">{specimen.arabicTitle}</h3>
              <button
                type="button"
                onClick={() => void audioService.speak(specimen.kidExplanation)}
                className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 text-xs cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>اسمع الشرح العلمي المبسط</span>
              </button>
            </div>
            <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
              {specimen.kidExplanation}
            </p>
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>{specimen.bookConnection}</span>
              <a
                href={specimen.provenanceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-400 hover:underline font-mono"
              >
                <span>{specimen.provenanceLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
