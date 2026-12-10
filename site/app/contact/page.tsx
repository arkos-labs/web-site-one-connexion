"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, ArrowRight, Send, ShieldCheck, FileText, Timer } from "lucide-react";
import Link from "next/link";
import { PHONE_DISPLAY, PHONE_TEL, EMAIL, LEGAL, MAPS_URL } from "@/lib/site-content";
import { HOURS } from "@/lib/hours";
import { trackEvent } from "@/components/GoogleAnalytics";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    pickupCity: "",
    shipment: "",
    message: "",
    website: "", // champ piège anti-robots
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error();
      trackEvent("demande_devis", { form: "contact" });
      trackEvent("generate_lead", { form: "contact" });
      setIsSubmitted(true);
      setFormData({ name: "", email: "", company: "", phone: "", pickupCity: "", shipment: "", message: "", website: "" });
    } catch {
      setError(`Envoi impossible pour le moment. Appelez-nous au ${PHONE_DISPLAY} ou écrivez à ${EMAIL}.`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFB]">
      
      {/* ── HEADER HERO ── */}
      <section className="relative overflow-hidden bg-ink py-20 text-white lg:py-28">
        <div className="relative mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent"></span>
            Assistance 7j/7
          </div>
          <h1 className="mb-6 text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-[1.05] tracking-tight text-white">
            Parlons de vos <span className="text-accent">livraisons</span>.
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-white/60 md:text-xl">
            Une urgence, une question sur nos services ou un besoin sur-mesure ? Notre équipe de régulation est à votre écoute pour vous apporter une solution immédiate.
          </p>
        </div>
      </section>

      {/* ── CONTENT SECTION ── */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          
          {/* Formulaire */}
          <div className="rounded-[4px] border border-line bg-paper-card p-6 shadow-xl shadow-ink/5 sm:p-10">
            <p className="mb-6 border-l-[3px] border-accent bg-paper px-4 py-3 text-[14.5px] text-ink">
              <strong>Une course dédiée dès 28 € TTC à Paris</strong>, enlèvement en moins de 45 minutes. Devis sur demande pour les courses régulières.
            </p>
            <h2 className="mb-2 text-2xl font-bold text-ink">Envoyez-nous un message</h2>
            <p className="mb-8 text-sm text-muted">Réponse sous 2 h ouvrées. 2 minutes, 4 champs obligatoires.</p>
            
            {isSubmitted ? (
              <div className="flex flex-col items-center justify-center rounded-[4px] bg-green-50 px-6 py-12 text-center text-green-700">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <Send size={24} className="text-green-600" />
                </div>
                <h3 className="mb-2 text-lg font-bold">Message Envoyé !</h3>
                <p className="text-sm">Nous avons bien enregistré votre demande et vous répondons sous 2 h ouvrées.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink">Nom complet</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                      placeholder="Jean Dupont"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink">Société <span className="font-normal normal-case tracking-normal text-muted">(facultatif)</span></label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                      placeholder="Nom de votre entreprise"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink">Email professionnel</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                    placeholder="jean@entreprise.com"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-phone" className="text-xs font-bold uppercase tracking-wider text-ink">Téléphone</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      minLength={6}
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                      placeholder="06 12 34 56 78"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-city" className="text-xs font-bold uppercase tracking-wider text-ink">Ville d&apos;enlèvement <span className="font-normal normal-case tracking-normal text-muted">(facultatif)</span></label>
                    <input
                      id="contact-city"
                      type="text"
                      value={formData.pickupCity}
                      onChange={(e) => setFormData({ ...formData, pickupCity: e.target.value })}
                      className="w-full rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                      placeholder="Paris 8e, Boulogne-Billancourt..."
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-shipment" className="text-xs font-bold uppercase tracking-wider text-ink">Nature et volume de l&apos;envoi <span className="font-normal normal-case tracking-normal text-muted">(facultatif)</span></label>
                  <input
                    id="contact-shipment"
                    type="text"
                    value={formData.shipment}
                    onChange={(e) => setFormData({ ...formData, shipment: e.target.value })}
                    className="w-full rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                    placeholder="Ex. : un pli A4, un colis de 5 kg, 10 courses par semaine"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink">Votre demande</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full resize-y rounded-[6px] border border-line bg-paper px-4 py-3.5 text-[14px] text-ink placeholder:text-label/60 transition-colors focus:border-accent focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-accent/15"
                    placeholder="Décrivez votre besoin de livraison express..."
                  ></textarea>
                </div>

                {error && (
                  <p role="alert" className="rounded-[6px] bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSending}
                  className="group mt-4 disabled:opacity-60 flex items-center justify-center gap-2 rounded-[6px] bg-accent py-4 text-[14px] font-bold text-white transition-colors hover:bg-accent-dark"
                >
                  {isSending ? "Envoi…" : "Demander mon devis"}
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
                </button>
              </form>
            )}
          </div>

          {/* Informations de contact */}
          <div className="flex flex-col justify-start gap-8">
            <div className="rounded-[4px] border border-line bg-paper-card p-6 shadow-sm">
              <h3 className="mb-4 text-[17px] font-bold text-ink">Ce que vous avez avec chaque course</h3>
              <ul className="flex flex-col gap-3 text-[14.5px] leading-[1.5] text-ink">
                <li className="flex items-start gap-3">
                  <ShieldCheck size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-accent" />
                  <span>Couverture Helvetia 33 000 € par sinistre (police 31.209.565)</span>
                </li>
                <li className="flex items-start gap-3">
                  <FileText size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-accent" />
                  <span>Preuve de remise horodatée, archivée 12 mois</span>
                </li>
                <li className="flex items-start gap-3">
                  <Timer size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-accent" />
                  <span>Enlèvement sous 45 minutes</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-accent" />
                  <span>7j/7 de 8h à 23h</span>
                </li>
              </ul>
              <a
                href={`tel:${PHONE_TEL}`}
                className="mt-5 flex items-center justify-center gap-2 rounded-[6px] border border-accent py-3 text-[14px] font-bold text-accent transition-colors hover:bg-accent hover:text-white"
              >
                <Phone size={16} strokeWidth={2.5} />
                Appeler le {PHONE_DISPLAY}
              </a>
            </div>
            <div className="flex flex-col rounded-[4px] bg-ink p-8 text-white shadow-xl">
              <h3 className="mb-6 text-xl font-bold">Informations directes</h3>
              
              <div className="flex flex-col gap-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                    <Phone size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">Dispatching / Urgences</div>
                    <a href={`tel:${PHONE_TEL}`} className="mt-1 block text-[17px] font-bold hover:text-accent transition-colors">
                      {PHONE_DISPLAY}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                    <Mail size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">Email général</div>
                    <a href={`mailto:${EMAIL}`} className="mt-1 block text-[15px] font-medium hover:text-white/80 transition-colors">
                      {EMAIL}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                    <Clock size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">Horaires d'opération</div>
                    <div className="mt-1 text-[15px] font-medium">7j/7 - 8h00 à 23h00</div>
                    <div className="mt-1 text-[13px] text-white/60">Tous les jours, y compris le dimanche.</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                    <Send size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">Prix</div>
                    <div className="mt-1 text-[15px] font-medium">Prix affiché avant de commander</div>
                    <div className="mt-1 text-[13px] text-white/60">Pour une course urgente, appelez le dispatching.</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                    <MapPin size={18} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">Siège social</div>
                    <div className="mt-1 text-[15px] font-medium leading-relaxed">
                      {LEGAL.adresse}
                    </div>
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-[13px] text-accent hover:underline"
                    >
                      Voir sur Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Préparer sa demande : contenu éditorial */}
      <section className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] pb-16">
        <div className="grid gap-12 lg:grid-cols-3">
          <div>
            <h2 className="text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.15] tracking-[-0.02em]">Ce qu&apos;il faut préparer avant d&apos;appeler</h2>
            <p className="mt-3 text-[15.5px] leading-[1.7] text-muted">
              Pour qu&apos;une course parte vite, rassemblez quatre informations : l&apos;adresse d&apos;enlèvement (avec code d&apos;accès et étage), l&apos;adresse de remise, la nature de l&apos;envoi et l&apos;heure à laquelle il doit arriver. Un numéro joignable côté enlèvement comme côté remise évite la plupart des retards.
            </p>
          </div>
          <div>
            <h2 className="text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.15] tracking-[-0.02em]">Nos horaires de prise en charge</h2>
            <p className="mt-3 text-[15.5px] leading-[1.7] text-muted">
              La prise en charge se fait {HOURS.label}, y compris le dimanche, en moins de 45 minutes sous réserve de disponibilité au moment de la commande. Hors de ces horaires, le formulaire reste disponible. Pour comprendre le déroulé d&apos;une course, voyez{" "}
              <Link href="/methode" className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark">notre méthode de course dédiée</Link>.
            </p>
          </div>
          <div>
            <h2 className="text-[clamp(22px,2.4vw,30px)] font-bold leading-[1.15] tracking-[-0.02em]">Comptes entreprise et facturation</h2>
            <p className="mt-3 text-[15.5px] leading-[1.7] text-muted">
              Pour des envois réguliers, vous pouvez{" "}
              <Link href="/services/compte-entreprise" className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark">ouvrir un compte entreprise</Link>
              {" "}: les courses de vos collaborateurs sont regroupées, avec un suivi centralisé. Le prix d&apos;une course s&apos;affiche avant de commander, et la grille figure sur{" "}
              <Link href="/tarifs" className="font-medium text-ink underline decoration-accent underline-offset-4 hover:text-accent-dark">nos tarifs</Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
