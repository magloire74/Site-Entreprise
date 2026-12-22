'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Box } from 'lucide-react';

export default function HeroSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="accueil"
      className="relative bg-[#111C2A] pt-24 pb-14 text-[#F5F6F8] sm:pt-28 lg:pt-32 lg:pb-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Copy column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#CBD5E1]">
              Pour artisans &amp; professionnels du bâtiment
              <span className="mx-2 text-white/35" aria-hidden="true">
                ·
              </span>
              France entière
            </p>

            <h1 className="mt-4 text-[clamp(2.25rem,4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-white">
              Des plans 3D lisibles et des outils web taillés pour le chantier.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-[17px]">
              Modélisation SketchUp avant travaux et mini-applications de devis ou
              suivi de chantier sur-mesure. Conçus par un agent en maintenance des
              bâtiments, pour coller à la réalité du terrain.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#simulateur"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#C9410C] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#AD3608] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB923C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111C2A]"
              >
                Estimer mon projet
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#expertises"
                className="inline-flex min-h-11 items-center text-sm font-medium text-[#E2E8F0] underline decoration-white/30 underline-offset-8 transition-colors hover:text-white hover:decoration-[#FB923C] whitespace-nowrap shrink-0"
              >
                Découvrir les 2 pôles
              </a>
            </div>
          </div>

          {/* Dominant visual anchor */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/14 bg-[#192739] lg:h-full lg:min-h-[380px]">
              {!imageError ? (
                <Image
                  src="/images/hero-sketchup-studio.jpg"
                  alt="Poste de modélisation 3D SketchUp présentant la coupe d’un logement rénové avec plans papier et télémètre laser"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#192739] p-6 text-center text-[#CBD5E1]">
                  <Box className="h-10 w-10 text-[#FB923C]" aria-hidden="true" />
                  <p className="text-sm font-medium">
                    Modélisation 3D SketchUp &amp; outils web bâtiment
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111C2A]/35 via-transparent to-transparent"
              />
            </div>
          </motion.div>
        </div>

        {/* Full-width proof strip below the split */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-white/12 pt-8 sm:grid-cols-3 sm:gap-8">
          <div>
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-2xl font-medium tracking-tight text-white tabular-nums">
              12 ans
            </p>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              de pratique quotidienne en maintenance des bâtiments et lecture de plans.
            </p>
          </div>
          <div className="sm:border-l sm:border-white/12 sm:pl-8">
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-2xl font-medium tracking-tight text-white tabular-nums">
              2 pôles
            </p>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              complémentaires : projection 3D avant travaux et mini-SaaS de gestion.
            </p>
          </div>
          <div className="sm:border-l sm:border-white/12 sm:pl-8">
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-2xl font-medium tracking-tight text-white tabular-nums">
              48 h
            </p>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              délai moyen pour un premier retour chiffré après réception de vos éléments.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
