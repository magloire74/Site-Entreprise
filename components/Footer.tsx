export default function Footer() {
  return (
    <footer className="bg-[#111C2A] text-[#CBD5E1]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/12 pb-8 md:flex-row md:items-center">
          <div>
            <a
              href="#accueil"
              className="font-[family-name:var(--font-bricolage)] text-lg font-bold tracking-tight text-white"
            >
              Équerre &amp; Code
            </a>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Modélisation 3D SketchUp &amp; outils web sur-mesure pour le bâtiment.
            </p>
          </div>

          <nav
            aria-label="Liens de pied de page"
            className="flex flex-wrap items-center gap-6 text-sm"
          >
            <a href="#expertises" className="transition-colors hover:text-white">
              Expertises
            </a>
            <a href="#a-propos" className="transition-colors hover:text-white">
              À propos
            </a>
            <a href="#simulateur" className="transition-colors hover:text-white">
              Chiffrage
            </a>
            <a href="#contact" className="transition-colors hover:text-white">
              Contact
            </a>
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>© 2026 Équerre &amp; Code · Julien Lefèvre · Entreprise individuelle</p>
          <p>
            <a
              href="mailto:bonjour@equerre-code.fr"
              className="transition-colors hover:text-white"
            >
              bonjour@equerre-code.fr
            </a>
            <span className="mx-2 text-white/25" aria-hidden="true">
              ·
            </span>
            <span>TVA non applicable ou 20 % selon régime</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
