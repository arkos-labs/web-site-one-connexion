"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  ShieldCheck,
  FileText,
  Building2,
  AtSign,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterForm() {
  const [accountType, setAccountType] = useState<"pro" | "particulier">("pro");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Champs B2B
  const [siret, setSiret] = useState("");
  const [raisonSociale, setRaisonSociale] = useState("");
  const [adresseFacturation, setAdresseFacturation] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [tva, setTva] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [validatingSiret, setValidatingSiret] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  // Valider SIRET via API
  const validateSiretHandler = async () => {
    if (!siret.trim()) return;

    setValidatingSiret(true);
    setError(null);

    try {
      const response = await fetch("/api/validate-siret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siret,
          raison_sociale: raisonSociale,
          // Vérification du SIRET seule : e-mail et nom ne sont souvent pas encore saisis.
          email: email.trim() || "verification@oneconnexion.com",
          nom_contact: `${firstName} ${lastName}`.trim() || "Contact",
          adresse_facturation: adresseFacturation,
        }),
      });

      const result = await response.json();

      if (result.valid && result.sireneData) {
        setTva(result.sireneData.tva_number || "");
        // Raison sociale officielle (Sirene) remplie automatiquement, adresse si le champ est vide.
        if (result.sireneData.raison_sociale) setRaisonSociale(result.sireneData.raison_sociale);
        if (result.sireneData.adresse && !adresseFacturation.trim()) setAdresseFacturation(result.sireneData.adresse);
        // Code postal et ville issus de Sirene, remplis automatiquement.
        if (result.sireneData.code_postal) setCodePostal(result.sireneData.code_postal);
        if (result.sireneData.ville) setVille(result.sireneData.ville);
        setError(null);
      } else {
        setError(result.errors?.join(" ") || "SIRET invalide.");
        setTva("");
      }
    } catch (err) {
      setError("Erreur lors de la validation du SIRET.");
      setTva("");
    } finally {
      setValidatingSiret(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    // Validation B2B si pro
    if (accountType === "pro") {
      if (!siret.trim()) {
        setError("SIRET obligatoire pour un compte professionnel.");
        return;
      }
      if (!raisonSociale.trim()) {
        setError("Raison sociale obligatoire.");
        return;
      }
      if (!adresseFacturation.trim()) {
        setError("Adresse de facturation obligatoire.");
        return;
      }
      if (!codePostal.trim() || !ville.trim()) {
        setError("Code postal et ville obligatoires.");
        return;
      }
      if (!tva) {
        setError("SIRET non validé. Cliquez sur 'Vérifier SIRET' d'abord.");
        return;
      }
    }

    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: `${firstName} ${lastName}`,
          company: accountType === "pro" ? company : null,
          phone,
          // Données B2B
          siret: accountType === "pro" ? siret : null,
          raison_sociale: accountType === "pro" ? raisonSociale : null,
          adresse_facturation: accountType === "pro" ? adresseFacturation : null,
          code_postal: accountType === "pro" ? codePostal : null,
          ville: accountType === "pro" ? ville : null,
          tva_number: accountType === "pro" ? tva : null,
        },
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else if (data.session) {
      // Confirmation email désactivée → session active directement
      router.push("/dashboard");
    } else {
      // Confirmation email activée → demander de vérifier
      setCheckEmail(true);
      setLoading(false);
    }
  };

  if (checkEmail) {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="mb-6 flex h-20 w-20 mx-auto items-center justify-center rounded-full bg-accent/10">
            <span className="text-4xl">📧</span>
          </div>
          <h2 className="mb-3 text-2xl font-bold text-ink">Vérifiez votre email</h2>
          <p className="mb-6 text-muted">
            Un lien de confirmation a été envoyé à <strong>{email}</strong>. Cliquez dessus pour activer votre compte.
          </p>
          <a href="/connexion" className="inline-flex items-center gap-2 rounded-[4px] bg-accent px-8 py-3 font-bold text-white hover:bg-accent-dark transition-colors">
            Retour à la connexion
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-76px)] max-w-[1240px] items-center justify-center px-[clamp(20px,4vw,28px)] py-12">
      
      <div className="grid w-full max-w-[1100px] grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        
        {/* Colonne Gauche : Argumentaire */}
        <div className="hidden flex-col justify-center lg:flex">
          
          <div className="mb-5 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] text-accent-dark uppercase">
            <span className="h-px w-6 bg-accent"></span>
            PARTENAIRE LOGISTIQUE URBAIN • PARIS & IDF
          </div>

          <h1 className="mb-5 text-[clamp(32px,4vw,48px)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
            Vos livraisons <br />
            express en toute <br />
            sérénité.
          </h1>

          <p className="mb-10 max-w-[48ch] text-[16.5px] leading-[1.65] text-muted">
            La solution de coursier sur-mesure pour les entreprises exigeantes. Enlèvement immédiat, dispatch en direct et suivi de chaque course en ligne.
          </p>

          <div className="flex flex-col gap-4">
            {/* Feature 1 */}
            <div className="flex items-start gap-4 rounded-[4px] border border-line bg-paper-card p-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] bg-ink text-white">
                <Clock size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-bold text-ink">Un coursier chez vous en moins de 45 minutes</h3>
                <p className="mt-1 text-sm text-muted">Mise à disposition immédiate d'un coursier deux-roues dédié à votre course.</p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="flex items-start gap-4 rounded-[4px] border border-line bg-paper-card p-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] bg-ink text-white">
                <ShieldCheck size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-bold text-ink">Un coursier dédié par course</h3>
                <p className="mt-1 text-sm text-muted">Une course, un coursier : sans regroupement ni passage par un centre de tri.</p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex items-start gap-4 rounded-[4px] border border-line bg-paper-card p-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] bg-ink text-white">
                <FileText size={20} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-bold text-ink">Facturation & Reporting Centralisés</h3>
                <p className="mt-1 text-sm text-muted">Suivi de chaque course en ligne, factures à 30 jours et preuve de livraison.</p>
              </div>
            </div>
          </div>

        </div>

        {/* Colonne Droite : Formulaire */}
        <div className="flex w-full flex-col overflow-hidden rounded-[4px] border border-line bg-paper-card shadow-sm">
          <div className="flex flex-col p-6 sm:p-8">
            
            {/* Header du Formulaire */}
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">Créer un compte</h2>
                <p className="mt-1 text-sm text-muted">Déployez vos expéditions urgentes en moins de 2 minutes.</p>
              </div>
              
              {/* Toggle Pro / Particulier */}
              <div className="flex shrink-0 rounded-full bg-paper p-1">
                <button
                  onClick={() => setAccountType("pro")}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                    accountType === "pro" 
                      ? "bg-paper-card text-accent shadow-sm" 
                      : "text-muted hover:text-ink"
                  }`}
                >
                  Professionnel
                </button>
                <button
                  onClick={() => setAccountType("particulier")}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                    accountType === "particulier" 
                      ? "bg-paper-card text-accent shadow-sm" 
                      : "text-muted hover:text-ink"
                  }`}
                >
                  Particulier
                </button>
              </div>
            </div>

            <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit}>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted">Prénom <span className="text-accent">*</span></label>
                  <input
                    type="text"
                    placeholder="ex. Alexandre"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted">Nom <span className="text-accent">*</span></label>
                  <input
                    type="text"
                    placeholder="ex. Dupont"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    required
                  />
                </div>
              </div>

              {accountType === "pro" && (
                <div className="flex flex-col gap-4 rounded-[4px] border border-line bg-paper p-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-ink">Infos B2B - Validation obligatoire</label>
                    <p className="mt-1 text-xs text-muted">Vos informations seront vérifiées auprès de l'INSEE.</p>
                  </div>

                  {/* SIRET */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted">SIRET <span className="text-accent">*</span></label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="14 chiffres : 12345678901234"
                        value={siret}
                        onChange={(e) => setSiret(e.target.value.replace(/\D/g, "").slice(0, 14))}
                        maxLength={14}
                        className="min-w-0 flex-1 rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                        required
                      />
                      <button
                        type="button"
                        onClick={validateSiretHandler}
                        disabled={validatingSiret || !siret}
                        className="shrink-0 rounded-[4px] bg-accent px-4 py-2.5 text-sm font-bold text-white hover:bg-accent-dark disabled:opacity-60"
                      >
                        {validatingSiret ? <Loader2 size={16} className="animate-spin" /> : "Vérifier"}
                      </button>
                    </div>
                  </div>

                  {/* Raison Sociale */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted">Raison Sociale <span className="text-accent">*</span></label>
                    <input
                      type="text"
                      placeholder="ex. Studio Créatif SARL"
                      value={raisonSociale}
                      onChange={(e) => setRaisonSociale(e.target.value)}
                      className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                      required
                    />
                  </div>

                  {/* Adresse Facturation */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted">Adresse de Facturation <span className="text-accent">*</span></label>
                    <input
                      type="text"
                      placeholder="ex. 123 Rue de la Paix"
                      value={adresseFacturation}
                      onChange={(e) => setAdresseFacturation(e.target.value)}
                      className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                      required
                    />
                  </div>

                  {/* Code postal et ville (remplis automatiquement avec le SIRET) */}
                  <div className="grid grid-cols-[120px_1fr] gap-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Code postal <span className="text-accent">*</span></label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="75000"
                        value={codePostal}
                        onChange={(e) => setCodePostal(e.target.value.replace(/\D/g, "").slice(0, 5))}
                        maxLength={5}
                        className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted">Ville <span className="text-accent">*</span></label>
                      <input
                        type="text"
                        placeholder="Paris"
                        value={ville}
                        onChange={(e) => setVille(e.target.value)}
                        className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                        required
                      />
                    </div>
                  </div>

                  {/* TVA (lecture seule) */}
                  {tva && (
                    <div className="flex items-center gap-2 rounded-[4px] bg-green-50 p-3">
                      <CheckCircle2 size={16} className="text-green-600" strokeWidth={2.5} />
                      <div>
                        <p className="text-xs font-bold text-green-900">Validé ✓</p>
                        <p className="text-xs text-green-700">TVA : {tva}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {accountType === "pro" && !tva && (
                <div className="flex items-start gap-3 rounded-[4px] border border-orange-200 bg-orange-50 p-3">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-orange-600" strokeWidth={2.5} />
                  <p className="text-xs text-orange-700">
                    <strong>Vérification SIRET requise</strong> pour valider votre compte professionnel.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted">Adresse email <span className="text-accent">*</span></label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-label">
                    <AtSign size={18} strokeWidth={1.5} />
                  </div>
                  <input
                    type="email"
                    placeholder="contact@votre-entreprise.fr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-[4px] border border-line bg-transparent py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted">Téléphone <span className="text-accent">*</span></label>
                <div className="flex rounded-[4px] border border-line bg-transparent focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
                  <div className="flex items-center gap-2 border-r border-line bg-paper px-3 py-2.5">
                    <span className="text-base leading-none">🇫🇷</span>
                    <span className="text-sm font-medium text-ink">+33</span>
                  </div>
                  <input
                    type="tel"
                    placeholder="06 12 34 56 78"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-ink placeholder:text-label focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted">Mot de passe <span className="text-accent">*</span></label>
                  <input
                    type="password"
                    placeholder="Min. 8 caractères"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted">Confirmer <span className="text-accent">*</span></label>
                  <input
                    type="password"
                    placeholder="Répéter le mot de passe"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-[4px] border border-line bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-[4px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] font-medium text-red-600">
                  {error}
                </p>
              )}

              {/* Checkbox Conditions */}
              <div className="mt-2 flex items-start gap-3">
                <div className="flex h-5 items-center">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
                    required
                  />
                </div>
                <p className="text-sm text-muted">
                  J'accepte les <Link href="#" className="font-medium text-accent hover:underline">conditions générales d'utilisation</Link> et la <Link href="#" className="font-medium text-accent hover:underline">politique de confidentialité</Link> ONE CONNEXION.
                </p>
              </div>

              <div className="mt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-8 py-3.5 font-bold text-white shadow-sm transition-all hover:bg-accent-dark hover:shadow-md disabled:opacity-60"
                >
                  {loading ? "Création en cours…" : `Créer mon compte ${accountType === "pro" ? "professionnel" : "particulier"}`}
                  {!loading && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" strokeWidth={2.5} />}
                </button>
              </div>

              <div className="mt-4 text-center">
                <p className="text-sm text-muted">
                  Déjà client ?{" "}
                  <Link
                    href="/connexion"
                    className="font-bold text-accent hover:text-accent-dark hover:underline"
                  >
                    Se connecter
                  </Link>
                </p>
              </div>
            </form>
          </div>
          
          {/* Footer Card */}
          <div className="flex items-center justify-between border-t border-line bg-paper px-6 py-4 text-xs font-medium text-muted sm:px-8">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-green-600" strokeWidth={2.5} />
              Chiffrement SSL 256-bit
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-green-600" strokeWidth={2.5} />
              Validation de compte immédiate
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
