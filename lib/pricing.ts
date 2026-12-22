export type PoleKey = 'sketchup' | 'web' | 'ai';

export type SketchupProjectType = 'amenagement' | 'renovation' | 'dossier';
export type SketchupDetailLevel = 'volume' | 'texture' | 'presentation';

export type WebProjectType = 'vitrine' | 'devis' | 'saas';
export type WebComplexityLevel = 'essentiel' | 'metier' | 'equipe';

export interface SketchupConfig {
  projectType: SketchupProjectType;
  surfaceM2: number;
  detailLevel: SketchupDetailLevel;
  includeSiteSurvey: boolean;
  include2DPlans: boolean;
  urgentDelivery: boolean;
}

export interface WebConfig {
  projectType: WebProjectType;
  moduleCount: number;
  complexity: WebComplexityLevel;
  includePdfExport: boolean;
  includeTraining: boolean;
  includeHostingSetup: boolean;
}

export interface QuoteLine {
  label: string;
  detail: string;
  amount: number;
}

export interface QuoteResult {
  poleLabel: string;
  title: string;
  lines: QuoteLine[];
  subtotalHT: number;
  vatAmount: number;
  total: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
}

const SKETCHUP_BASE: Record<
  SketchupProjectType,
  { label: string; baseFee: number; perM2: number; baseDays: number; desc: string }
> = {
  amenagement: {
    label: 'Aménagement intérieur',
    baseFee: 320,
    perM2: 7,
    baseDays: 3,
    desc: 'Agencement cuisine, salle de bain, cloisons et mobilier sur-mesure.',
  },
  renovation: {
    label: 'Rénovation complète / extension',
    baseFee: 540,
    perM2: 9,
    baseDays: 5,
    desc: 'État existant, démolitions, projections structurelles et vues en coupe.',
  },
  dossier: {
    label: 'Dossier visuel avant travaux',
    baseFee: 680,
    perM2: 11,
    baseDays: 6,
    desc: 'Insertion paysagère, plans de masse et vues d’accord client ou mairie.',
  },
};

const SKETCHUP_DETAIL: Record<
  SketchupDetailLevel,
  { label: string; multiplier: number; extraDays: number; note: string }
> = {
  volume: {
    label: 'Volumes & cotes',
    multiplier: 1.0,
    extraDays: 0,
    note: 'Maquette filaire / argile cotée pour valider les circulations.',
  },
  texture: {
    label: 'Matériaux & textures',
    multiplier: 1.25,
    extraDays: 1,
    note: 'Revêtements réalistes, menuiseries et teintes fidèles aux devis.',
  },
  presentation: {
    label: 'Rendu client haute netteté',
    multiplier: 1.5,
    extraDays: 2,
    note: 'Éclairages naturels, vues HD prêtes à envoyer ou imprimer.',
  },
};

const WEB_BASE: Record<
  WebProjectType,
  { label: string; baseFee: number; perModule: number; baseDays: number; desc: string }
> = {
  vitrine: {
    label: 'Site vitrine artisan',
    baseFee: 950,
    perModule: 180,
    baseDays: 6,
    desc: 'Présentation claire des savoir-faire, galerie chantier et demande de devis.',
  },
  devis: {
    label: 'Outil devis & facturation',
    baseFee: 1650,
    perModule: 290,
    baseDays: 10,
    desc: 'Chiffrage rapide sur mobile, catalogue d’ouvrages et relances clients.',
  },
  saas: {
    label: 'Mini-SaaS suivi de chantier',
    baseFee: 2600,
    perModule: 380,
    baseDays: 16,
    desc: 'Planning d’interventions, comptes rendus photo et suivi d’avancement.',
  },
};

const WEB_COMPLEXITY: Record<
  WebComplexityLevel,
  { label: string; multiplier: number; extraDays: number; note: string }
> = {
  essentiel: {
    label: 'Solo artisan',
    multiplier: 1.0,
    extraDays: 0,
    note: 'Un compte unique, interface directe pour téléphone et bureau.',
  },
  metier: {
    label: 'Multi-corps d’état',
    multiplier: 1.2,
    extraDays: 3,
    note: 'Bibliothèque de prix personnalisée, gestion TVA et statuts de chantier.',
  },
  equipe: {
    label: 'Équipe & accès clients',
    multiplier: 1.4,
    extraDays: 6,
    note: 'Comptes collaborateurs, espace lecture client et historique complet.',
  },
};

export function calculateSketchupQuote(
  config: SketchupConfig,
  applyVat: boolean
): QuoteResult {
  const base = SKETCHUP_BASE[config.projectType];
  const detail = SKETCHUP_DETAIL[config.detailLevel];

  const surfaceCost = Math.round(config.surfaceM2 * base.perM2);
  const modelingRaw = base.baseFee + surfaceCost;
  const finishSupplement = Math.round(modelingRaw * (detail.multiplier - 1));

  const lines: QuoteLine[] = [
    {
      label: `Modélisation SketchUp — ${base.label}`,
      detail: `Forfait initial + ${config.surfaceM2} m² (${base.perM2} € / m²)`,
      amount: modelingRaw,
    },
  ];

  if (finishSupplement > 0) {
    lines.push({
      label: `Niveau de finition : ${detail.label}`,
      detail: detail.note,
      amount: finishSupplement,
    });
  }

  let extraDays = detail.extraDays;

  if (config.includeSiteSurvey) {
    lines.push({
      label: 'Relevé laser et prises de cotes sur site',
      detail: 'Déplacement local inclus (hors frais kilométriques éloignés)',
      amount: 190,
    });
    extraDays += 1;
  }

  if (config.include2DPlans) {
    lines.push({
      label: 'Plans 2D cotés (LayOut / PDF à l’échelle)',
      detail: 'Vues en plan, élévations et légendes prêtes pour le chantier',
      amount: 210,
    });
    extraDays += 1;
  }

  if (config.urgentDelivery) {
    const subtotalBeforeUrgency = lines.reduce((sum, l) => sum + l.amount, 0);
    lines.push({
      label: 'Traitement prioritaire (sous 72 h ouvrées)',
      detail: 'Majoration forfaitaire de 20 % pour calage immédiat',
      amount: Math.round(subtotalBeforeUrgency * 0.2),
    });
    extraDays = Math.max(-2, extraDays - 2);
  }

  const subtotalHT = lines.reduce((sum, line) => sum + line.amount, 0);
  const vatAmount = applyVat ? Math.round(subtotalHT * 0.2) : 0;
  const total = subtotalHT + vatAmount;

  const minDays = Math.max(2, base.baseDays + extraDays + (config.surfaceM2 > 140 ? 2 : 0));
  const maxDays = minDays + 2;

  return {
    poleLabel: 'Pôle 01 · Modélisation 3D SketchUp',
    title: base.label,
    lines,
    subtotalHT,
    vatAmount,
    total,
    estimatedDaysMin: config.urgentDelivery ? 2 : minDays,
    estimatedDaysMax: config.urgentDelivery ? 3 : maxDays,
  };
}

export function calculateWebQuote(
  config: WebConfig,
  applyVat: boolean
): QuoteResult {
  const base = WEB_BASE[config.projectType];
  const comp = WEB_COMPLEXITY[config.complexity];

  const moduleLabel =
    config.projectType === 'vitrine' ? 'pages / sections' : 'modules métier';
  const moduleCost = Math.round(config.moduleCount * base.perModule);
  const buildRaw = base.baseFee + moduleCost;
  const complexitySupplement = Math.round(buildRaw * (comp.multiplier - 1));

  const lines: QuoteLine[] = [
    {
      label: `Conception & développement — ${base.label}`,
      detail: `Socle technique + ${config.moduleCount} ${moduleLabel}`,
      amount: buildRaw,
    },
  ];

  if (complexitySupplement > 0) {
    lines.push({
      label: `Périmètre : ${comp.label}`,
      detail: comp.note,
      amount: complexitySupplement,
    });
  }

  let extraDays = comp.extraDays;

  if (config.includePdfExport) {
    lines.push({
      label: 'Génération PDF automatique (devis / rapports)',
      detail: 'Modèles conformes aux mentions obligatoires du bâtiment',
      amount: 280,
    });
    extraDays += 2;
  }

  if (config.includeTraining) {
    lines.push({
      label: 'Prise en main terrain & guide court',
      detail: 'Visio ou présentiel (1 h 30) avec cas réels de votre activité',
      amount: 150,
    });
  }

  if (config.includeHostingSetup) {
    lines.push({
      label: 'Mise en ligne, nom de domaine & sauvegardes',
      detail: 'Configuration initiale clé en main sur votre propriété',
      amount: 220,
    });
    extraDays += 1;
  }

  const subtotalHT = lines.reduce((sum, line) => sum + line.amount, 0);
  const vatAmount = applyVat ? Math.round(subtotalHT * 0.2) : 0;
  const total = subtotalHT + vatAmount;

  const minDays = base.baseDays + extraDays + Math.floor(config.moduleCount / 2);
  const maxDays = minDays + 4;

  return {
    poleLabel: 'Pôle 02 · Site web & Mini-SaaS',
    title: base.label,
    lines,
    subtotalHT,
    vatAmount,
    total,
    estimatedDaysMin: minDays,
    estimatedDaysMax: maxDays,
  };
}

export function formatEUR(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function buildQuoteSummaryText(
  quote: QuoteResult,
  applyVat: boolean
): string {
  const dateStr = new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
  }).format(new Date());

  const linesText = quote.lines
    .map(
      (line) =>
        `- ${line.label} (${line.detail}) : ${formatEUR(line.amount)} HT`
    )
    .join('\n');

  const vatLine = applyVat
    ? `TVA (20 %) : ${formatEUR(quote.vatAmount)}\nTotal TTC estimé : ${formatEUR(quote.total)}`
    : `TVA non applicable (art. 293 B du CGI)\nTotal net estimé : ${formatEUR(quote.total)}`;

  return [
    'ESTIMATION INDICATIVE — ÉQUERRE & CODE',
    `Date : ${dateStr}`,
    `Prestation : ${quote.poleLabel} — ${quote.title}`,
    '----------------------------------------',
    linesText,
    '----------------------------------------',
    `Sous-total HT : ${formatEUR(quote.subtotalHT)}`,
    vatLine,
    `Délai indicatif : ${quote.estimatedDaysMin} à ${quote.estimatedDaysMax} jours ouvrés`,
    '',
    'Ce document est une simulation non contractuelle. Le devis définitif est établi après échange sur votre besoin terrain.',
    'Contact : bonjour@equerre-code.fr',
  ].join('\n');
}

export { SKETCHUP_BASE, SKETCHUP_DETAIL, WEB_BASE, WEB_COMPLEXITY };
