'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Send, X } from 'lucide-react';
import type { TransferredEstimate } from './EstimationSimulator';

export interface ContactFormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  pole: 'sketchup' | 'web' | 'mixte';
  message: string;
}

interface ContactSectionProps {
  form: ContactFormState;
  onChangeForm: (patch: Partial<ContactFormState>) => void;
  submitted: boolean;
  onSetSubmitted: (value: boolean) => void;
  transferredEstimate: TransferredEstimate | null;
  onClearEstimate: () => void;
  onResetForm: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection({
  form,
  onChangeForm,
  submitted,
  onSetSubmitted,
  transferredEstimate,
  onClearEstimate,
  onResetForm,
}: ContactSectionProps) {
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.name.trim().length < 2) {
      next.name = 'Veuillez renseigner votre nom et prénom.';
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (form.message.trim().length < 10) {
      next.message =
        'Merci de décrire brièvement votre besoin (10 caractères minimum).';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    onSetSubmitted(true);
  };

  const handleReset = () => {
    setErrors({});
    onResetForm();
  };

  return (
    <section
      id="contact"
      className="border-t border-[#E2E6EC] bg-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Contact context */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#5B6878]">Contact direct</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111C2A] sm:text-4xl">
              Parlons de votre prochain chantier ou outil.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Envoyez quelques lignes sur votre besoin, un croquis coté ou le
              résultat du simulateur. Vous recevez une réponse claire sous 24 à
              48 h ouvrées, sans engagement.
            </p>

            <div className="mt-10 divide-y divide-[#E6EAF0] border-y border-[#E6EAF0]">
              <div className="flex items-start gap-3.5 py-4">
                <Mail
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C9410C]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#111C2A]">E-mail</p>
                  <a
                    href="mailto:bonjour@equerre-code.fr"
                    className="mt-0.5 block text-sm text-[#475569] hover:text-[#111C2A] hover:underline"
                  >
                    bonjour@equerre-code.fr
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C9410C]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#111C2A]">
                    Disponibilités
                  </p>
                  <p className="mt-0.5 text-sm text-[#475569]">
                    Lundi au vendredi · 8 h 30 – 18 h 30
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C9410C]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#111C2A]">
                    Zone d’intervention
                  </p>
                  <p className="mt-0.5 text-sm text-[#475569]">
                    À distance sur toute la France · Relevés sur site en local
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#DCE2EA] bg-[#F8FAFC] p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2
                    className="mx-auto h-11 w-11 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-2xl font-semibold text-[#111C2A]">
                    Message bien préparé et enregistré
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
                    Merci {form.name}. Cette démonstration a validé votre demande
                    pour{' '}
                    <span className="font-medium text-[#111C2A]">
                      {form.email}
                    </span>
                    . En production, vous recevez un retour sous 24 à 48 h
                    ouvrées.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-7 inline-flex min-h-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-medium text-[#111C2A] transition-colors hover:bg-[#F1F5F9]"
                  >
                    Envoyer une autre demande
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {transferredEstimate && (
                    <div className="flex items-start justify-between gap-3 rounded-xl border border-[#C9410C]/25 bg-white px-4 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-[#111C2A]">
                          Estimation jointe au message
                        </p>
                        <p className="mt-0.5 text-[#475569]">
                          {transferredEstimate.label}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onClearEstimate}
                        aria-label="Retirer l’estimation jointe"
                        className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#111C2A]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#111C2A]"
                      >
                        Nom &amp; prénom *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => {
                          onChangeForm({ name: e.target.value });
                          if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Thomas Bernard"
                        aria-invalid={Boolean(errors.name)}
                        className="mt-1.5 min-h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#111C2A] placeholder:text-[#64748B] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs font-medium text-red-700">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block text-sm font-medium text-[#111C2A]"
                      >
                        Entreprise / corps d’état
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        autoComplete="organization"
                        value={form.company}
                        onChange={(e) =>
                          onChangeForm({ company: e.target.value })
                        }
                        placeholder="Menuiserie Bernard SARL"
                        className="mt-1.5 min-h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#111C2A] placeholder:text-[#64748B] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#111C2A]"
                      >
                        E-mail *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => {
                          onChangeForm({ email: e.target.value });
                          if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="contact@entreprise.fr"
                        aria-invalid={Boolean(errors.email)}
                        className="mt-1.5 min-h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#111C2A] placeholder:text-[#64748B] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs font-medium text-red-700">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-[#111C2A]"
                      >
                        Téléphone (optionnel)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) =>
                          onChangeForm({ phone: e.target.value })
                        }
                        placeholder="06 00 00 00 00"
                        className="mt-1.5 min-h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#111C2A] placeholder:text-[#64748B] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-pole"
                      className="block text-sm font-medium text-[#111C2A]"
                    >
                      Sujet principal
                    </label>
                    <select
                      id="contact-pole"
                      value={form.pole}
                      onChange={(e) =>
                        onChangeForm({
                          pole: e.target.value as ContactFormState['pole'],
                        })
                      }
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#111C2A] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                    >
                      <option value="sketchup">
                        Modélisation 3D SketchUp / plans avant travaux
                      </option>
                      <option value="web">
                        Site web artisan ou mini-SaaS (devis / suivi)
                      </option>
                      <option value="mixte">
                        Les deux pôles / question générale
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#111C2A]"
                    >
                      Votre besoin *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => {
                        onChangeForm({ message: e.target.value });
                        if (errors.message) {
                          setErrors((p) => ({ ...p, message: undefined }));
                        }
                      }}
                      placeholder="Indiquez la surface approximative, votre délai souhaité ou ce qui vous fait perdre du temps aujourd’hui…"
                      aria-invalid={Boolean(errors.message)}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#111C2A] placeholder:text-[#64748B] focus:border-[#C9410C] focus:outline-none focus:ring-2 focus:ring-[#C9410C]/20"
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs font-medium text-red-700">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#C9410C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#AD3608] sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9410C] focus-visible:ring-offset-2"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Envoyer ma demande
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
