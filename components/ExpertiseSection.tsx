'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Box, Check, LayoutDashboard } from 'lucide-react';
import type { PoleKey } from '@/lib/pricing';

interface ExpertiseSectionProps {
  onSelectPoleForSimulator: (pole: PoleKey) => void;
}

const POLES = [
  {
    key: 'sketchup' as const,
    index: '01.',
    title: 'Modélisation 3D SketchUp',
    subtitle: 'Visualiser avant de casser une cloison ou commander les matériaux.',
    image: '/images/pole-sketchup-3d.jpg',
    imageAlt:
      'Maquette isométrique 3D réalisée sous SketchUp montrant la coupe d’un appartement rénové avec charpente bois, cuisine et salle d’eau',
    icon: Box,
    deliverables: [
      'Plans d’aménagement intérieur, extensions et coupes techniques',
      'Projections réalistes avant travaux pour rassurer le client final',
      'Export 2D coté à l’échelle prêt pour les équipes ou dossiers mairie',
      'Relevés sur site (en local) ou travail précis à partir de vos croquis',
    ],
    outcome: 'Moins d’aller-retour sur le chantier et des devis signés plus rapidement.',
    ctaLabel: 'Simuler une modélisation 3D',
  },
  {
    key: 'web' as const,
    index: '02.',
    title: 'Sites web & mini-SaaS métier',
    subtitle: 'Alléger l’administratif du soir sans payer une usine à gaz.',
    image: '/images/pole-web-artisan.jpg',
    imageAlt:
      'Ordinateur portable et tablette posés sur un établi en bois montrant un outil web épuré de devis et de suivi de chantier',
    icon: LayoutDashboard,
    deliverables: [
      'Sites vitrines rapides pensés pour transformer les visites en appels qualifiés',
      'Mini-outils de chiffrage et devis utilisables sur téléphone ou tablette',
      'Tableaux de suivi de chantier, comptes rendus photo et relances clients',
      'Code livré clé en main, sans abonnement logiciel lourd par utilisateur',
    ],
    outcome: 'Un outil calibré exactement sur votre métier, utilisable dès le premier jour.',
    ctaLabel: 'Simuler un outil web',
  },
];

export default function ExpertiseSection({
  onSelectPoleForSimulator,
}: ExpertiseSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="expertises"
      className="bg-[#F5F6F8] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#5B6878]">
            Deux expertises complémentaires
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111C2A] sm:text-4xl">
            Du plan technique à l’outil de gestion quotidien.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#475569]">
            Plutôt que de multiplier les prestataires, vous échangez avec un seul
            interlocuteur qui comprend à la fois les contraintes physiques d’un
            local et la simplicité attendue sur un écran.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          {POLES.map((pole, idx) => {
            const Icon = pole.icon;
            const imgFailed = failedImages[pole.key];

            return (
              <motion.article
                key={pole.key}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE2EA] bg-white"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E2E6EC] bg-[#EEF1F5]">
                  {!imgFailed ? (
                    <Image
                      src={pole.image}
                      alt={pole.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [pole.key]: true }))
                      }
                      className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#475569]">
                      <Icon className="h-9 w-9 text-[#111C2A]" aria-hidden="true" />
                      <span className="text-sm font-medium">{pole.title}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm font-medium text-[#C9410C] tabular-nums">
                      {pole.index}
                    </span>
                    <Icon
                      className="h-5 w-5 text-[#111C2A]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#111C2A]">
                    {pole.title}
                  </h3>
                  <p className="mt-2 text-base text-[#475569]">{pole.subtitle}</p>

                  <ul className="mt-6 space-y-3 border-t border-[#E6EAF0] pt-6">
                    {pole.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-[15px] leading-snug text-[#334155]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C9410C]"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <p className="mb-4 border-t border-[#E6EAF0] pt-4 text-sm font-medium text-[#111C2A]">
                      {pole.outcome}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectPoleForSimulator(pole.key)}
                      className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#C9410C] transition-colors hover:text-[#AD3608] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] rounded-sm"
                    >
                      {pole.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
