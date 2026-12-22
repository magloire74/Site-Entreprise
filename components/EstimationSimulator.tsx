'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Box,
  ChevronDown,
  ChevronUp,
  Download,
  LayoutDashboard,
  Loader2,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  SKETCHUP_BASE,
  SKETCHUP_DETAIL,
  WEB_BASE,
  WEB_COMPLEXITY,
  buildQuoteSummaryText,
  calculateSketchupQuote,
  calculateWebQuote,
  formatEUR,
  type PoleKey,
  type SketchupConfig,
  type SketchupDetailLevel,
  type SketchupProjectType,
  type WebComplexityLevel,
  type WebConfig,
  type WebProjectType,
} from '@/lib/pricing';

interface AiAnalysisResult {
  poleRecommande: string;
  synthese: string;
  budgetMinHT: number;
  budgetMaxHT: number;
  delaiJoursOuvres: string;
  livrables: string[];
  pointsVigilance: string[];
  prochaineEtape: string;
}

export interface TransferredEstimate {
  pole: 'sketchup' | 'web' | 'mixte';
  label: string;
  summaryText: string;
}

interface EstimationSimulatorProps {
  activePole: PoleKey;
  onChangePole: (pole: PoleKey) => void;
  onTransferEstimate: (estimate: TransferredEstimate) => void;
}

const DEFAULT_SKETCHUP: SketchupConfig = {
  projectType: 'renovation',
  surfaceM2: 65,
  detailLevel: 'texture',
  includeSiteSurvey: false,
  include2DPlans: true,
  urgentDelivery: false,
};

const DEFAULT_WEB: WebConfig = {
  projectType: 'devis',
  moduleCount: 4,
  complexity: 'metier',
  includePdfExport: true,
  includeTraining: true,
  includeHostingSetup: false,
};

const AI_EXAMPLES = [
  {
    label: 'Rénovation local commercial 110 m²',
    pole: 'sketchup' as const,
    text: 'Réaménagement d’un ancien local de 110 m² en cabinet avec salle d’attente, 3 bureaux cloisonnés et sanitaire PMR. J’ai besoin de valider la circulation avant travaux avec le bailleur et d’extraire les coupes cotées pour le plaquiste.',
  },
  {
    label: 'Outil devis terrain plomberie',
    pole: 'web' as const,
    text: 'Petite entreprise de plomberie-chauffage (3 techniciens). On veut arrêter d’envoyer des devis le dimanche soir : un outil simple sur mobile pour chiffrer les interventions récurrentes, ajouter des photos et exporter un PDF propre.',
  },
];

export default function EstimationSimulator({
  activePole,
  onChangePole,
  onTransferEstimate,
}: EstimationSimulatorProps) {
  const [sketchup, setSketchup] = useState<SketchupConfig>(DEFAULT_SKETCHUP);
  const [web, setWeb] = useState<WebConfig>(DEFAULT_WEB);
  const [applyVat, setApplyVat] = useState(true);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  // AI deep-thinking analysis state
  const [aiPole, setAiPole] = useState<'sketchup' | 'web' | 'mixte'>('mixte');
  const [aiDescription, setAiDescription] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiAnalysisResult | null>(null);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);
  const [showReasoning, setShowReasoning] = useState(false);

  const quote = useMemo(() => {
    if (activePole === 'web') {
      return calculateWebQuote(web, applyVat);
    }
    return calculateSketchupQuote(sketchup, applyVat);
  }, [activePole, sketchup, web, applyVat]);

  const handleReset = () => {
    if (activePole === 'sketchup') {
      setSketchup(DEFAULT_SKETCHUP);
    } else if (activePole === 'web') {
      setWeb(DEFAULT_WEB);
    } else {
      setAiDescription('');
      setAiError(null);
      setAiResult(null);
      setAiReasoning(null);
    }
  };

  const handleDownloadSummary = () => {
    const content = buildQuoteSummaryText(quote, applyVat);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `estimation-equerre-code-${activePole}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setDownloadedNotice(true);
    window.setTimeout(() => setDownloadedNotice(false), 3000);
  };

  const handleTransfer = () => {
    const summaryText = buildQuoteSummaryText(quote, applyVat);
    onTransferEstimate({
      pole: activePole === 'web' ? 'web' : 'sketchup',
      label: `${quote.title} · ${formatEUR(quote.total)} ${applyVat ? 'TTC' : 'net'}`,
      summaryText,
    });
  };

  const handleTransferAi = () => {
    if (!aiResult) return;
    const summaryLines = [
      `Pré-analyse projet : ${aiResult.poleRecommande}`,
      `Fourchette indicative : ${formatEUR(aiResult.budgetMinHT)} à ${formatEUR(aiResult.budgetMaxHT)} HT (${aiResult.delaiJoursOuvres})`,
      '',
      `Description transmise :\n${aiDescription.trim()}`,
      '',
      `Synthèse :\n${aiResult.synthese}`,
    ].join('\n');

    onTransferEstimate({
      pole: aiPole,
      label: `${aiResult.poleRecommande} · ${formatEUR(aiResult.budgetMinHT)}–${formatEUR(aiResult.budgetMaxHT)} HT`,
      summaryText: summaryLines,
    });
  };

  const handleRunAiAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = aiDescription.trim();
    if (trimmed.length < 15) {
      setAiError(
        'Merci de préciser votre besoin en au moins 15 caractères (surface, métier, objectif).'
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    setAiReasoning(null);
    setShowReasoning(false);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pole: aiPole,
          description: trimmed,
        }),
      });

      const payload = (await response.json()) as {
        analysis?: AiAnalysisResult;
        reasoningSummary?: string | null;
        error?: string;
      };

      if (!response.ok || !payload.analysis) {
        setAiError(
          payload.error ||
            "L'analyse approfondie est indisponible pour le moment. Utilisez l'estimateur instantané."
        );
        return;
      }

      setAiResult(payload.analysis);
      setAiReasoning(payload.reasoningSummary ?? null);
    } catch {
      setAiError(
        "Impossible de joindre le serveur d'analyse. Vérifiez votre connexion ou utilisez l'estimateur instantané."
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section
      id="simulateur"
      className="bg-[#F5F6F8] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#5B6878]">
              Démonstration interactive
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111C2A] sm:text-4xl">
              Mini-outil de chiffrage en direct.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#475569]">
              Un aperçu concret de la clarté des outils livrés aux artisans :
              ajustez les paramètres ci-dessous pour obtenir une estimation
              indicative immédiate, ou décrivez un cas complexe.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-[#DCE2EA] bg-white px-3.5 py-2 text-sm font-medium text-[#334155] transition-colors hover:border-[#94A3B8] hover:text-[#111C2A] md:self-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Réinitialiser
          </button>
        </div>

        {/* Workbench container (single-level depth) */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#DCE2EA] bg-white">
          {/* Interactive segmented tab switcher */}
          <div
            role="tablist"
            aria-label="Choix du mode de chiffrage"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] bg-[#F8FAFC] px-4 py-3 sm:px-6"
          >
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#E9EEF4] p-1">
              <button
                type="button"
                role="tab"
                aria-selected={activePole === 'sketchup'}
                onClick={() => onChangePole('sketchup')}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                  activePole === 'sketchup'
                    ? 'bg-white text-[#111C2A] shadow-sm'
                    : 'text-[#475569] hover:text-[#111C2A]'
                }`}
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                Modélisation 3D
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activePole === 'web'}
                onClick={() => onChangePole('web')}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                  activePole === 'web'
                    ? 'bg-white text-[#111C2A] shadow-sm'
                    : 'text-[#475569] hover:text-[#111C2A]'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Web &amp; Mini-SaaS
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activePole === 'ai'}
                onClick={() => onChangePole('ai')}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                  activePole === 'ai'
                    ? 'bg-white text-[#111C2A] shadow-sm'
                    : 'text-[#475569] hover:text-[#111C2A]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Analyse projet complexe
              </button>
            </div>

            {activePole !== 'ai' && (
              <label className="no-print inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#475569] select-none">
                <input
                  type="checkbox"
                  checked={applyVat}
                  onChange={(e) => setApplyVat(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CBD5E1] accent-[#C9410C]"
                />
                <span>Afficher la TVA (20 %)</span>
              </label>
            )}
          </div>

          <AnimatePresence mode="wait">
            {activePole === 'ai' ? (
              <motion.div
                key="tab-ai"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* AI Input Column */}
                <form
                  onSubmit={handleRunAiAnalysis}
                  className="p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-[#E2E6EC]"
                >
                  <h3 className="text-lg font-semibold text-[#111C2A]">
                    Étude préalable d’un besoin spécifique
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    Décrivez un chantier atypique ou un process administratif à
                    simplifier. L’analyse structure les livrables, la fourchette
                    budgétaire et les points de vigilance terrain.
                  </p>

                  <div className="mt-5">
                    <span className="block text-sm font-medium text-[#111C2A]">
                      Orientation pressentie
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'mixte', label: 'À définir' },
                          { id: 'sketchup', label: 'Modélisation 3D' },
                          { id: 'web', label: 'Web / Mini-SaaS' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAiPole(opt.id)}
                          className={`min-h-9 rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                            aiPole === opt.id
                              ? 'border-[#111C2A] bg-[#111C2A] text-white'
                              : 'border-[#DCE2EA] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#111C2A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="ai-project-desc"
                      className="block text-sm font-medium text-[#111C2A]"
                    >
                      Description de votre projet
                    </label>
                    <textarea
                      id="ai-project-desc"
                      rows={5}
                      value={aiDescription}
                      onChange={(e) => setAiDescription(e.target.value)}
                      placeholder="Ex. : Aménagement de combles de 75 m² avec escalier sur-mesure et salle d’eau, ou création d’un mini-outil pour gérer mes fiches d’intervention…"
                      className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm leading-relaxed text-[#111C2A] placeholder:text-[#64748B] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[#5B6878]">Exemples :</span>
                      {AI_EXAMPLES.map((ex) => (
                        <button
                          key={ex.label}
                          type="button"
                          onClick={() => {
                            setAiPole(ex.pole);
                            setAiDescription(ex.text);
                            setAiError(null);
                          }}
                          className="text-xs font-medium text-[#C9410C] underline decoration-[#C9410C]/40 underline-offset-4 hover:text-[#AD3608]"
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {aiError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-900"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                        aria-hidden="true"
                      />
                      <span>{aiError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#C9410C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#AD3608] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] focus-visible:ring-offset-2"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Analyse approfondie en cours…
                      </>
                    ) : (
                      <>
                        Analyser mon besoin
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>

                {/* AI Output Column */}
                <div className="flex flex-col bg-[#111C2A] p-6 text-[#F5F6F8] sm:p-8 lg:col-span-6">
                  {aiResult ? (
                    <div className="flex flex-1 flex-col">
                      <p className="text-xs font-medium text-[#FB923C]">
                        {aiResult.poleRecommande}
                      </p>
                      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/12 pb-4">
                        <p className="font-[family-name:var(--font-ibm-plex-mono)] text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                          {formatEUR(aiResult.budgetMinHT)} – {formatEUR(aiResult.budgetMaxHT)}{' '}
                          <span className="text-sm font-normal text-[#CBD5E1]">HT</span>
                        </p>
                        <span className="text-sm text-[#CBD5E1] tabular-nums">
                          {aiResult.delaiJoursOuvres}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#E2E8F0]">
                        {aiResult.synthese}
                      </p>

                      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <h4 className="text-sm font-semibold text-white">
                            Livrables conseillés
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#CBD5E1]">
                            {aiResult.livrables.map((item) => (
                              <li key={item}>· {item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-white">
                            Vigilance terrain
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-sm text-[#CBD5E1]">
                            {aiResult.pointsVigilance.map((item) => (
                              <li key={item}>· {item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <p className="mt-5 border-t border-white/12 pt-4 text-sm text-[#E2E8F0]">
                        <strong className="font-semibold text-white">
                          Prochaine étape :{' '}
                        </strong>
                        {aiResult.prochaineEtape}
                      </p>

                      {aiReasoning && (
                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={() => setShowReasoning((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white"
                          >
                            {showReasoning ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {showReasoning
                              ? 'Masquer la note de raisonnement'
                              : 'Voir la note de raisonnement'}
                          </button>
                          {showReasoning && (
                            <p className="mt-2 rounded-lg border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-[#CBD5E1]">
                              {aiReasoning}
                            </p>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleTransferAi}
                        className="mt-auto pt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#C9410C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#AD3608]"
                      >
                        Joindre cette étude au formulaire de contact
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col justify-center py-8 text-[#CBD5E1]">
                      <p className="text-base font-semibold text-white">
                        Résultat de l’étude technique
                      </p>
                      <p className="mt-2 max-w-md text-sm leading-relaxed">
                        Renseignez les contraintes de votre projet (ou choisissez
                        un exemple) pour obtenir un cadrage structuré : pôle
                        recommandé, fourchette budgétaire HT, livrables et points
                        à vérifier avant intervention.
                      </p>
                      <p className="mt-6 border-t border-white/12 pt-4 text-xs text-[#94A3B8]">
                        Pour un chiffrage instantané sans appel externe, basculez
                        sur les onglets « Modélisation 3D » ou « Web &amp; Mini-SaaS ».
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`tab-${activePole}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Controls column */}
                <div className="space-y-7 p-6 sm:p-8 lg:col-span-7">
                  {activePole === 'sketchup' ? (
                    <>
                      {/* Project type */}
                      <div>
                        <span className="block text-sm font-semibold text-[#111C2A]">
                          Type de prestation 3D
                        </span>
                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {(
                            Object.keys(SKETCHUP_BASE) as SketchupProjectType[]
                          ).map((key) => {
                            const item = SKETCHUP_BASE[key];
                            const selected = sketchup.projectType === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() =>
                                  setSketchup((prev) => ({
                                    ...prev,
                                    projectType: key,
                                  }))
                                }
                                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                                  selected
                                    ? 'border-[#111C2A] bg-[#111C2A] text-white'
                                    : 'border-[#DCE2EA] bg-white text-[#111C2A] hover:border-[#94A3B8]'
                                }`}
                              >
                                <span className="text-sm font-semibold leading-snug">
                                  {item.label}
                                </span>
                                <span
                                  className={`mt-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-xs tabular-nums ${
                                    selected ? 'text-[#CBD5E1]' : 'text-[#5B6878]'
                                  }`}
                                >
                                  dès {formatEUR(item.baseFee)} HT
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Surface slider */}
                      <div>
                        <div className="flex items-baseline justify-between gap-4">
                          <label
                            htmlFor="surface-slider"
                            className="text-sm font-semibold text-[#111C2A]"
                          >
                            Surface concernée
                          </label>
                          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-lg font-semibold text-[#111C2A] tabular-nums">
                            {sketchup.surfaceM2} m²
                          </span>
                        </div>
                        <input
                          id="surface-slider"
                          type="range"
                          min={15}
                          max={250}
                          step={5}
                          value={sketchup.surfaceM2}
                          onChange={(e) =>
                            setSketchup((prev) => ({
                              ...prev,
                              surfaceM2: Number(e.target.value),
                            }))
                          }
                          className="studio-range mt-3 w-full cursor-pointer"
                        />
                        <div className="mt-1.5 flex justify-between font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#5B6878] tabular-nums">
                          <span>15 m²</span>
                          <span>130 m²</span>
                          <span>250 m²</span>
                        </div>
                      </div>

                      {/* Detail level */}
                      <div>
                        <span className="block text-sm font-semibold text-[#111C2A]">
                          Niveau de rendu
                        </span>
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {(
                            Object.keys(SKETCHUP_DETAIL) as SketchupDetailLevel[]
                          ).map((key) => {
                            const item = SKETCHUP_DETAIL[key];
                            const selected = sketchup.detailLevel === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() =>
                                  setSketchup((prev) => ({
                                    ...prev,
                                    detailLevel: key,
                                  }))
                                }
                                className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                                  selected
                                    ? 'border-[#C9410C] bg-[#C9410C]/8 text-[#9A3412]'
                                    : 'border-[#DCE2EA] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#111C2A]'
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-2 text-xs text-[#5B6878]">
                          {SKETCHUP_DETAIL[sketchup.detailLevel].note}
                        </p>
                      </div>

                      {/* Add-ons */}
                      <div>
                        <span className="block text-sm font-semibold text-[#111C2A]">
                          Options pratiques
                        </span>
                        <div className="mt-3 divide-y divide-[#E6EAF0] rounded-xl border border-[#DCE2EA]">
                          <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#F8FAFC]">
                            <span className="flex items-center gap-3 text-sm text-[#111C2A]">
                              <input
                                type="checkbox"
                                checked={sketchup.include2DPlans}
                                onChange={(e) =>
                                  setSketchup((prev) => ({
                                    ...prev,
                                    include2DPlans: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 rounded accent-[#C9410C]"
                              />
                              Plans 2D cotés (LayOut / PDF)
                            </span>
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#475569] tabular-nums">
                              + 210 €
                            </span>
                          </label>

                          <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#F8FAFC]">
                            <span className="flex items-center gap-3 text-sm text-[#111C2A]">
                              <input
                                type="checkbox"
                                checked={sketchup.includeSiteSurvey}
                                onChange={(e) =>
                                  setSketchup((prev) => ({
                                    ...prev,
                                    includeSiteSurvey: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 rounded accent-[#C9410C]"
                              />
                              Relevé laser sur site (secteur local)
                            </span>
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#475569] tabular-nums">
                              + 190 €
                            </span>
                          </label>

                          <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#F8FAFC]">
                            <span className="flex items-center gap-3 text-sm text-[#111C2A]">
                              <input
                                type="checkbox"
                                checked={sketchup.urgentDelivery}
                                onChange={(e) =>
                                  setSketchup((prev) => ({
                                    ...prev,
                                    urgentDelivery: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 rounded accent-[#C9410C]"
                              />
                              Livraison prioritaire (sous 72 h ouvrées)
                            </span>
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#475569] tabular-nums">
                              + 20 %
                            </span>
                          </label>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Web project type */}
                      <div>
                        <span className="block text-sm font-semibold text-[#111C2A]">
                          Type de solution web
                        </span>
                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {(Object.keys(WEB_BASE) as WebProjectType[]).map(
                            (key) => {
                              const item = WEB_BASE[key];
                              const selected = web.projectType === key;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() =>
                                    setWeb((prev) => ({
                                      ...prev,
                                      projectType: key,
                                    }))
                                  }
                                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                                    selected
                                      ? 'border-[#111C2A] bg-[#111C2A] text-white'
                                      : 'border-[#DCE2EA] bg-white text-[#111C2A] hover:border-[#94A3B8]'
                                  }`}
                                >
                                  <span className="text-sm font-semibold leading-snug">
                                    {item.label}
                                  </span>
                                  <span
                                    className={`mt-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-xs tabular-nums ${
                                      selected ? 'text-[#CBD5E1]' : 'text-[#5B6878]'
                                    }`}
                                  >
                                    dès {formatEUR(item.baseFee)} HT
                                  </span>
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>

                      {/* Module slider */}
                      <div>
                        <div className="flex items-baseline justify-between gap-4">
                          <label
                            htmlFor="module-slider"
                            className="text-sm font-semibold text-[#111C2A]"
                          >
                            {web.projectType === 'vitrine'
                              ? 'Nombre de pages / rubriques'
                              : 'Nombre de modules métier (clients, devis, planning…)'}
                          </label>
                          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-lg font-semibold text-[#111C2A] tabular-nums">
                            {web.moduleCount}
                          </span>
                        </div>
                        <input
                          id="module-slider"
                          type="range"
                          min={2}
                          max={10}
                          step={1}
                          value={web.moduleCount}
                          onChange={(e) =>
                            setWeb((prev) => ({
                              ...prev,
                              moduleCount: Number(e.target.value),
                            }))
                          }
                          className="studio-range mt-3 w-full cursor-pointer"
                        />
                        <div className="mt-1.5 flex justify-between font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#5B6878] tabular-nums">
                          <span>2</span>
                          <span>6</span>
                          <span>10</span>
                        </div>
                      </div>

                      {/* Complexity */}
                      <div>
                        <span className="block text-sm font-semibold text-[#111C2A]">
                          Organisation cible
                        </span>
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {(
                            Object.keys(WEB_COMPLEXITY) as WebComplexityLevel[]
                          ).map((key) => {
                            const item = WEB_COMPLEXITY[key];
                            const selected = web.complexity === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() =>
                                  setWeb((prev) => ({
                                    ...prev,
                                    complexity: key,
                                  }))
                                }
                                className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] ${
                                  selected
                                    ? 'border-[#C9410C] bg-[#C9410C]/8 text-[#9A3412]'
                                    : 'border-[#DCE2EA] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#111C2A]'
                                }`}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-2 text-xs text-[#5B6878]">
                          {WEB_COMPLEXITY[web.complexity].note}
                        </p>
                      </div>

                      {/* Web Add-ons */}
                      <div>
                        <span className="block text-sm font-semibold text-[#111C2A]">
                          Accompagnement &amp; options
                        </span>
                        <div className="mt-3 divide-y divide-[#E6EAF0] rounded-xl border border-[#DCE2EA]">
                          <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#F8FAFC]">
                            <span className="flex items-center gap-3 text-sm text-[#111C2A]">
                              <input
                                type="checkbox"
                                checked={web.includePdfExport}
                                onChange={(e) =>
                                  setWeb((prev) => ({
                                    ...prev,
                                    includePdfExport: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 rounded accent-[#C9410C]"
                              />
                              Export PDF automatique (devis / rapports)
                            </span>
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#475569] tabular-nums">
                              + 280 €
                            </span>
                          </label>

                          <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#F8FAFC]">
                            <span className="flex items-center gap-3 text-sm text-[#111C2A]">
                              <input
                                type="checkbox"
                                checked={web.includeTraining}
                                onChange={(e) =>
                                  setWeb((prev) => ({
                                    ...prev,
                                    includeTraining: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 rounded accent-[#C9410C]"
                              />
                              Formation prise en main (1 h 30) &amp; guide
                            </span>
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#475569] tabular-nums">
                              + 150 €
                            </span>
                          </label>

                          <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#F8FAFC]">
                            <span className="flex items-center gap-3 text-sm text-[#111C2A]">
                              <input
                                type="checkbox"
                                checked={web.includeHostingSetup}
                                onChange={(e) =>
                                  setWeb((prev) => ({
                                    ...prev,
                                    includeHostingSetup: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 rounded accent-[#C9410C]"
                              />
                              Mise en ligne, domaine &amp; sauvegardes
                            </span>
                            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#475569] tabular-nums">
                              + 220 €
                            </span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Live Quote Summary Panel */}
                <div className="flex flex-col justify-between bg-[#111C2A] p-6 text-[#F5F6F8] sm:p-8 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium text-[#FB923C]">
                      {quote.poleLabel}
                    </p>
                    <h3 className="mt-1.5 text-xl font-semibold text-white">
                      Estimation indicative
                    </h3>

                    <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
                      {quote.lines.map((line) => (
                        <div
                          key={line.label}
                          className="flex items-start justify-between gap-4 py-3.5"
                        >
                          <div>
                            <p className="text-sm font-medium text-white">
                              {line.label}
                            </p>
                            <p className="mt-0.5 text-xs text-[#94A3B8]">
                              {line.detail}
                            </p>
                          </div>
                          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm font-medium text-white whitespace-nowrap shrink-0 tabular-nums">
                            {formatEUR(line.amount)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 space-y-2 text-sm">
                      <div className="flex justify-between text-[#CBD5E1]">
                        <span>Sous-total HT</span>
                        <span className="font-[family-name:var(--font-ibm-plex-mono)] tabular-nums">
                          {formatEUR(quote.subtotalHT)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#CBD5E1]">
                        <span>
                          {applyVat
                            ? 'TVA (20 %)'
                            : 'TVA non applicable (art. 293 B)'}
                        </span>
                        <span className="font-[family-name:var(--font-ibm-plex-mono)] tabular-nums">
                          {formatEUR(quote.vatAmount)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-white/15 pt-4">
                        <span className="text-base font-semibold text-white">
                          Total {applyVat ? 'TTC' : 'net'} estimé
                        </span>
                        <span className="font-[family-name:var(--font-ibm-plex-mono)] text-3xl font-semibold tracking-tight text-white tabular-nums">
                          {formatEUR(quote.total)}
                        </span>
                      </div>
                      <p className="text-right text-xs text-[#CBD5E1] tabular-nums">
                        Délai indicatif : {quote.estimatedDaysMin} à{' '}
                        {quote.estimatedDaysMax} jours ouvrés
                      </p>
                    </div>
                  </div>

                  <div className="no-print mt-8 space-y-3">
                    <button
                      type="button"
                      onClick={handleTransfer}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#C9410C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#AD3608] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C]"
                    >
                      Transférer cette estimation vers le contact
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleDownloadSummary}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-[#E2E8F0] transition-colors hover:bg-white/12 whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        {downloadedNotice ? 'Téléchargé' : 'Exporter (.txt)'}
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-[#E2E8F0] transition-colors hover:bg-white/12 whitespace-nowrap"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        Imprimer
                      </button>
                    </div>
                    <p className="text-center text-xs text-[#94A3B8]">
                      Chiffrage simulé à titre indicatif, ajusté après échange
                      sur vos plans ou votre méthode de travail.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
