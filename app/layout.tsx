import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bricolage',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Équerre & Code — Modélisation 3D SketchUp & Mini-SaaS Bâtiment',
  description:
    'Indépendant en modélisation 3D SketchUp et outils web sur-mesure pour les professionnels et artisans du bâtiment. Approche terrain issue de la maintenance des bâtiments.',
  openGraph: {
    title: 'Équerre & Code — Modélisation 3D SketchUp & Mini-SaaS Bâtiment',
    description:
      'Indépendant en modélisation 3D SketchUp et outils web sur-mesure pour les professionnels et artisans du bâtiment. Approche terrain issue de la maintenance des bâtiments.',
    type: 'website',
    locale: 'fr_FR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Équerre & Code — Modélisation 3D SketchUp & Mini-SaaS Bâtiment',
    description:
      'Modélisation 3D SketchUp et création de sites web ou mini-SaaS de gestion pour artisans du bâtiment.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${bricolage.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#F5F6F8] text-[#111C2A] antialiased selection:bg-[#C9410C]/15 selection:text-[#111C2A]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
