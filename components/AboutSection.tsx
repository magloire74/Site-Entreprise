'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'motion/react';
import { HardHat } from 'lucide-react';

const FIELD_PRINCIPLES = [
  {
    index: '01',
    title: 'Des plans réellement exécutables',
    text: 'Les réseaux, les hauteurs sous plafond, les trémies et les accès maintenance sont pris en compte dès la modélisation pour éviter les mauvaises surprises à la pose.',
  },
  {
    index: '02',
    title: 'Des interfaces pensées pour le terrain',
    text: 'Pas de menus complexes ni d’écrans surchargés : un artisan doit pouvoir créer une ligne de devis ou cocher une intervention en moins de trente secondes depuis son véhicule.',
  },
  {
    index: '03',
    title: 'Un langage direct, sans jargon technique',
    text: 'On parle métrés, délais, fournisseurs, TVA travaux et marges nettes. Chaque livrable vise un gain de temps mesurable dès la semaine suivante.',
  },
];

export default function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="a-propos"
      className="border-y border-[#E2E6EC] bg-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#DCE2EA] bg-[#EEF1F5]">
              {!imageError ? (
                <Image
                  src="/images/about-maintenance-field.jpg"
                  alt="Julien Lefèvre, agent en maintenance des bâtiments, consultant un plan sur tablette devant des réseaux techniques"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#475569]">
                  <HardHat className="h-10 w-10 text-[#111C2A]" aria-hidden="true" />
                  <span className="text-sm font-medium">
                    Julien Lefèvre — Maintenance des bâtiments
                  </span>
                </div>
              )}
            </div>
            <p className="mt-3 text-sm text-[#5B6878]">
              Julien Lefèvre
              <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>
              Agent en maintenance des bâtiments &amp; fondateur
            </p>
          </motion.div>

          {/* Editorial copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-sm font-medium text-[#5B6878]">
              À propos · Approche terrain
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111C2A] sm:text-4xl">
              Conçu par quelqu’un qui tient aussi une pince et un télémètre.
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#475569]">
              Avant de dessiner des maquettes 3D et de développer des applications
              de gestion, j’interviens au quotidien en maintenance des bâtiments :
              plomberie, électricité, menuiserie, coordination de travaux et
              relation avec les usagers.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              C’est cette expérience concrète qui fait la différence. Je sais ce
              qu’un chef de chantier a vraiment besoin de voir sur un plan
              SketchUp, et je sais combien d’heures un artisan perd le soir à
              recopier ses devis sur un tableur bancal.
            </p>

            <div className="mt-10 divide-y divide-[#E6EAF0] border-y border-[#E6EAF0]">
              {FIELD_PRINCIPLES.map((item) => (
                <div
                  key={item.index}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4"
                >
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm font-medium text-[#C9410C] tabular-nums sm:col-span-2">
                    {item.index}.
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="text-base font-semibold text-[#111C2A]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
