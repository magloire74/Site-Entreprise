'use client';

import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import ExpertiseSection from './ExpertiseSection';
import AboutSection from './AboutSection';
import EstimationSimulator, {
  type TransferredEstimate,
} from './EstimationSimulator';
import ContactSection, { type ContactFormState } from './ContactSection';
import Footer from './Footer';
import type { PoleKey } from '@/lib/pricing';

const INITIAL_FORM: ContactFormState = {
  name: '',
  company: '',
  email: '',
  phone: '',
  pole: 'sketchup',
  message: '',
};

export default function LandingClient() {
  const [activePole, setActivePole] = useState<PoleKey>('sketchup');
  const [transferredEstimate, setTransferredEstimate] =
    useState<TransferredEstimate | null>(null);
  const [contactForm, setContactForm] = useState<ContactFormState>(INITIAL_FORM);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleSelectPoleForSimulator = useCallback((pole: PoleKey) => {
    setActivePole(pole);
    const el = document.getElementById('simulateur');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleTransferEstimate = useCallback((estimate: TransferredEstimate) => {
    setTransferredEstimate(estimate);
    setContactSubmitted(false);
    setContactForm((prev) => ({
      ...prev,
      pole: estimate.pole,
      message: estimate.summaryText,
    }));
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleChangeContactForm = useCallback(
    (patch: Partial<ContactFormState>) => {
      setContactForm((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleResetContactForm = useCallback(() => {
    setContactSubmitted(false);
    setContactForm(INITIAL_FORM);
    setTransferredEstimate(null);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F6F8] text-[#111C2A]">
        <Navbar />
        <main>
          <HeroSection />
          <ExpertiseSection
            onSelectPoleForSimulator={handleSelectPoleForSimulator}
          />
          <AboutSection />
          <EstimationSimulator
            activePole={activePole}
            onChangePole={setActivePole}
            onTransferEstimate={handleTransferEstimate}
          />
          <ContactSection
            form={contactForm}
            onChangeForm={handleChangeContactForm}
            submitted={contactSubmitted}
            onSetSubmitted={setContactSubmitted}
            transferredEstimate={transferredEstimate}
            onClearEstimate={() => setTransferredEstimate(null)}
            onResetForm={handleResetContactForm}
          />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
