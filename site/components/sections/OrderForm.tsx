"use client";

import { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Settings,
  Building2,
  Package,
  Mail,
  Truck,
  Zap,
  Clock,
  Calendar,
  User,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  CreditCard
} from 'lucide-react';
import { createClient } from "@/lib/supabase/client";
import { createAnonClient } from "@/lib/supabase/anon";
import { payWithSavedMethod } from "@/lib/saved-payment";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { checkIdfAddress } from "@/lib/address-idf";
import { splitTTC, isServedAddress, ServiceLevel, isEveningSlot, EVENING_SURCHARGE_TTC } from "@/lib/pricing";
import { useRoutePrice } from "@/lib/use-route-price";
import { parisLocalToISO } from "@/lib/order-schedule";
import { formulaHoursError } from "@/lib/service-hours";
import UnservedAddressAlert, { useUnservedAddresses } from "@/components/UnservedAddressAlert";
import LargeParcelAlert from "@/components/LargeParcelAlert";
import { ORDER_NATURES, NATURE_DETAIL_MAX, natureLabel } from "@/lib/order-nature";
import { notifyNewOrder } from "@/lib/notify-new-order";
import GuestAccountBox from "@/components/GuestAccountBox";
import DeferredPaymentNote from "@/components/DeferredPaymentNote";
import { saveOrderDraft, loadOrderDraft, clearOrderDraft, checkoutSessionIdFromUrl, cameBackFromCheckout, abandonCheckout } from "@/lib/order-draft";
import { trackEvent } from "@/lib/track-event";

// Tarifs TTC (TVA 20 % comprise) pour tous les clients.
const eur = (n: number) => `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

export default function OrderForm() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  // Parcours visiteur (cf. lib/track-event) : ouverture, étape atteinte, erreur, envoi, Stripe.
  useEffect(() => { trackEvent("order_open"); }, []);
  useEffect(() => { trackEvent("order_step", { step }); }, [step]);
  useEffect(() => { if (formError) trackEvent("order_error", { step, detail: formError }); }, [formError, step]);
  useEffect(() => { if (submitted) trackEvent("order_submitted"); }, [submitted]);
  const [checkingAddress, setCheckingAddress] = useState(false);

  // Form state
  const [clientType, setClientType] = useState<'entreprise' | 'particulier'>('entreprise');
  const [format, setFormat] = useState('doc');
  const [nature, setNature] = useState('');
  const [natureDetail, setNatureDetail] = useState("");
  const [delai, setDelai] = useState('standard');
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [returnTrip, setReturnTrip] = useState(false);
  const [contactName, setContactName] = useState(""); // nom de la société (pro)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactEmailConfirm, setContactEmailConfirm] = useState("");
  const [notes, setNotes] = useState("");
  const [pickupDetails, setPickupDetails] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  // Première saisie de chaque adresse (une fois par visiteur et par formulaire) : cf. lib/track-event.
  const addressTracked = useRef({ pickup: false, dropoff: false });
  useEffect(() => {
    if (pickupAddress.trim() && !addressTracked.current.pickup) {
      addressTracked.current.pickup = true;
      trackEvent("order_address_pickup");
    }
  }, [pickupAddress]);
  useEffect(() => {
    if (dropoffAddress.trim() && !addressTracked.current.dropoff) {
      addressTracked.current.dropoff = true;
      trackEvent("order_address_dropoff");
    }
  }, [dropoffAddress]);
  // Adresse hors Paris / IDF : blocage immédiat, alerte après une courte pause de frappe.
  const outOfZone = [pickupAddress, dropoffAddress].some((a) => a.trim().length > 0 && !isServedAddress(a));
  const showZoneAlert = useUnservedAddresses([pickupAddress, dropoffAddress]);
  const [paymentMode, setPaymentMode] = useState<'carte' | 'fin_de_mois'>('carte');
  const [debitMethod, setDebitMethod] = useState<'sepa' | 'virement'>('sepa');

  // La navette (course programmée) est réservée aux clients avec un compte
  const [hasAccount, setHasAccount] = useState(false);

  // Champs B2B
  const [siret, setSiret] = useState("");
  const [raisonSociale, setRaisonSociale] = useState("");
  const [adresseFacturation, setAdresseFacturation] = useState("");
  const [tva, setTva] = useState("");
  const [validatingSiret, setValidatingSiret] = useState(false);

  const siretRef = useRef("");
  const supabase = createClient();

  // Tout est déduit du SIRET : raison sociale, adresse et TVA
  const validateSiretHandler = async (siretToCheck: string) => {
    if (!siretToCheck.trim()) return;
    setValidatingSiret(true);
    setFormError("");
    try {
      const response = await fetch("/api/validate-siret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siret: siretToCheck,
          email: contactEmail || "verif@siret.fr",
          nom_contact: contactName || "Société",
        }),
      });
      const result = await response.json();
      if (siretRef.current !== siretToCheck) return; // le SIRET a changé pendant la vérification
      if (result.valid && result.sireneData) {
        setTva(result.sireneData.tva_number || "");
        setRaisonSociale(result.sireneData.raison_sociale || "");
        // Le nom officiel fait foi : il remplace un nom saisi avant ou issu d'un SIRET précédent
        if (result.sireneData.raison_sociale) setContactName(result.sireneData.raison_sociale);
        if (result.sireneData.adresse) setAdresseFacturation(result.sireneData.adresse);
      } else {
        setFormError(result.errors?.join(" ") || "SIRET invalide.");
        setTva("");
      }
    } catch {
      if (siretRef.current !== siretToCheck) return;
      setFormError("Erreur lors de la validation du SIRET.");
      setTva("");
    } finally {
      if (siretRef.current === siretToCheck) setValidatingSiret(false);
    }
  };

  // Vérification automatique dès que les 14 chiffres sont saisis
  // Commande envoyée : la confirmation (code de suivi) est bien plus courte que le formulaire,
  // on remonte dessus au lieu de laisser le client face au pied de page.
  useEffect(() => {
    if (submitted) document.getElementById("commander")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [submitted]);

  // Retour de Stripe sans payer : bouton débloqué (page restaurée du cache), commande abandonnée
  // annulée, et formulaire rempli comme le client l'avait laissé, à la dernière étape.
  useEffect(() => {
    const comeBack = (persisted: boolean) => {
      setSubmitting(false);
      const draft = loadOrderDraft();
      if (draft?.source !== "form" || (!persisted && !cameBackFromCheckout())) return;
      abandonCheckout(draft);
      if (!persisted) {
        const v = draft.values;
        setClientType(v.clientType ?? "entreprise"); setFormat(v.format ?? "doc"); setNature(v.nature ?? "");
        setNatureDetail(v.natureDetail ?? ""); setDelai(v.delai ?? "standard");
        setPickupAddress(v.pickupAddress ?? ""); setDropoffAddress(v.dropoffAddress ?? "");
        setContactName(v.contactName ?? ""); setFirstName(v.firstName ?? ""); setLastName(v.lastName ?? ""); setContactPhone(v.contactPhone ?? "");
        setContactEmail(v.contactEmail ?? ""); setContactEmailConfirm(v.contactEmailConfirm ?? "");
        setNotes(v.notes ?? ""); setPickupDetails(v.pickupDetails ?? ""); setRecipientName(v.recipientName ?? "");
        setScheduledDate(v.scheduledDate ?? ""); setScheduledTime(v.scheduledTime ?? "");
        setSiret(v.siret ?? ""); setRaisonSociale(v.raisonSociale ?? ""); setAdresseFacturation(v.adresseFacturation ?? "");
        setTva(v.tva ?? ""); setPaymentMode(v.paymentMode ?? "carte"); setDebitMethod(v.debitMethod ?? "sepa");
        setStep(3);
        setTimeout(() => document.getElementById("commander")?.scrollIntoView({ behavior: "smooth" }), 300);
      }
    };
    comeBack(false);
    const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) comeBack(true); };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    siretRef.current = siret;
    if (siret.length === 14) validateSiretHandler(siret);
    else setValidatingSiret(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siret]);

  useEffect(() => {
    // Client connecté : nom et téléphone de son compte pré-remplis (sans écraser une saisie déjà faite).
    const prefillFromAccount = (user: any) => {
      const meta = user?.user_metadata ?? {};
      const full = String(meta.full_name ?? "").trim();
      const [first = "", ...rest] = full.split(/\s+/);
      if (first) setFirstName((v) => v || first);
      if (rest.length) setLastName((v) => v || rest.join(" "));
      if (meta.phone) setContactPhone((v) => v || String(meta.phone).replace(/[^\d+]/g, "").slice(0, 12));
      const company = String(meta.raison_sociale || meta.company || "").trim();
      if (company) setContactName((v) => v || company);
    };
    supabase.auth.getUser().then(({ data: { user } }: any) => { setHasAccount(!!user); prefillFromAccount(user); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e: any, session: any) => setHasAccount(!!session?.user));
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasAccount && delai === 'navette') setDelai('standard');
  }, [hasAccount, delai]);

  // Pas de tarif hors Paris / Île-de-France ; petite couronne : prix au km (distance par la route).
  // Enlèvement programmé : son heure décide du supplément de soirée (dès 20h) ; sinon l'heure de la commande.
  const whenISO = delai === 'navette' && scheduledDate ? parisLocalToISO(scheduledDate, scheduledTime) : null;
  const evening = isEveningSlot(whenISO);
  // Formule dont la livraison dépasserait la fermeture (23 h) : grisée, et refusée à l'envoi.
  const hoursErr = (id: string) => formulaHoursError(id, whenISO);
  const estimatedPrice = useRoutePrice(pickupAddress, dropoffAddress, delai as ServiceLevel, returnTrip, [], whenISO);
  // Prix de chaque délai affiché sur les boutons, dès que les adresses sont saisies.
  const priceNormal = useRoutePrice(pickupAddress, dropoffAddress, 'standard', returnTrip, [], whenISO);
  const priceUrgent = useRoutePrice(pickupAddress, dropoffAddress, 'urgent', returnTrip, [], whenISO);
  const priceFlash = useRoutePrice(pickupAddress, dropoffAddress, 'flash', returnTrip, [], whenISO);

  useEffect(() => {
    const search = window.location.search;
    if (search) {
      const params = new URLSearchParams(search);
      const p = params.get('pickup');
      const d = params.get('dropoff');
      if (p) setPickupAddress(p);
      if (d) setDropoffAddress(d);
    }

    if (clientType === 'particulier' && delai === 'navette') {
      setDelai('standard');
    }

    const handleUpdate = (e: any) => {
      if (e.detail?.pickup) setPickupAddress(e.detail.pickup);
      if (e.detail?.dropoff) setDropoffAddress(e.detail.dropoff);
    };

    window.addEventListener('update-order-form', handleUpdate);
    return () => window.removeEventListener('update-order-form', handleUpdate);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    // `required` accepte une valeur faite uniquement d'espaces : on vérifie à la main.
    if (outOfZone) return; // adresse hors zone : alerte affichée, pas de commande
    // Programmée : contrôle sur l'heure choisie (rien tant que la date n'est pas saisie).
    const hoursProblem = delai === 'navette' && !whenISO ? null : hoursErr(delai);
    if (hoursProblem) { setFormError(hoursProblem); return; }
    if (step === 1 && (!pickupAddress.trim() || !dropoffAddress.trim())) {
      setFormError("Renseignez une adresse d'enlèvement et une adresse de livraison (des caractères, pas seulement des espaces).");
      return;
    }
    if (step === 1) {
      setCheckingAddress(true);
      const [p, d] = await Promise.all([
        checkIdfAddress(pickupAddress, "d'enlèvement"),
        checkIdfAddress(dropoffAddress, "de livraison"),
      ]);
      setCheckingAddress(false);
      if (!p.ok) { setFormError(p.error); return; }
      if (!d.ok) { setFormError(d.error); return; }
      setPickupAddress(p.label);
      setDropoffAddress(d.label);
    }
    if (step === 2) {
      if (clientType === 'entreprise') {
        if (!siret.trim()) {
          setFormError("SIRET obligatoire pour une commande professionnelle.");
          return;
        }
        if (!tva) {
          setFormError(validatingSiret ? "Vérification du SIRET en cours, un instant." : "SIRET non reconnu. Vérifiez les 14 chiffres.");
          return;
        }
        if (!adresseFacturation.trim()) {
          setFormError("Adresse de facturation obligatoire.");
          return;
        }
      }
      if (!firstName.trim() || !lastName.trim()) {
        setFormError("Renseignez votre prénom et votre nom.");
        return;
      }
      if (clientType === "entreprise" && !contactName.trim()) {
        setFormError("Renseignez le nom de la société.");
        return;
      }
      if (contactPhone.replace(/\D/g, "").length < 9) {
        setFormError("Renseignez un numéro de téléphone valide.");
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(contactEmail.trim())) {
        setFormError("Renseignez une adresse email valide.");
        return;
      }
      // Les factures des pros partent par email : une faute de frappe et elles n'arrivent jamais.
      if (clientType === 'entreprise' && contactEmail.trim().toLowerCase() !== contactEmailConfirm.trim().toLowerCase()) {
        setFormError("Les deux adresses email ne correspondent pas.");
        return;
      }
    }

    if (step < 3) {
      setStep(step + 1);
      return;
    }
    if (!nature) {
      setFormError("Choisissez ce que vous envoyez.");
      return;
    }
    if (nature === "autre" && !natureDetail.trim()) { setFormError("Précisez ce que vous envoyez."); return; }
    // Pas de commande sans prix : le prix affiché est celui qui sera débité (voir /api/pricing/quote).
    if (estimatedPrice === null) { setFormError("Le prix n'est pas encore disponible (calcul en cours ou service de distance indisponible). Patientez quelques secondes puis réessayez."); return; }

    setSubmitting(true);
    trackEvent("order_submit");

    let { data: { user } } = await supabase.auth.getUser();
    // Connecté à un compte, mais la commande est passée avec un autre e-mail (autre client, autre
    // entreprise) : elle ne doit pas atterrir dans ce compte. On déconnecte, la commande part comme
    // celle d'un nouveau client et son propre compte est créé à la confirmation.
    if (user && user.email?.toLowerCase() !== contactEmail.trim().toLowerCase()) user = null;
    // Commande « sans compte » : aucune session ne doit rester dans le navigateur, sinon l'insertion
    // part avec le jeton de l'ancien compte et la base la refuse. Déconnexion locale (sans appel réseau,
    // elle ne peut pas échouer), y compris si la vérification du compte a échoué mais qu'un jeton reste.
    if (!user) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) await supabase.auth.signOut({ scope: "local" });
    }

    // Code de suivi généré ici : un visiteur non connecté n'a pas le droit
    // de relire la commande après l'avoir créée.
    const trackingCode = `OC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    // Pas de colonnes dédiées : ces infos partent dans les consignes lues par le dispatch.
    const orderNotes = [
      delai === 'navette' && scheduledDate ? `Navette programmée le ${scheduledDate}${scheduledTime ? ` à ${scheduledTime}` : ''}` : '',
      pickupDetails.trim() && `Enlèvement (étage/digicode/bureau) : ${pickupDetails.trim()}`,
      recipientName.trim() && `Destinataire sur place : ${recipientName.trim()}`,
      notes.trim(),
    ].filter(Boolean).join('\n');

    // Sans compte : client « visiteur » sans session, la commande part toujours en rôle anon.
    const db = user ? supabase : createAnonClient();
    const { data: orderData, error } = await db
      .from("orders")
      .insert({
        user_id: user?.id ?? null,
        tracking_code: trackingCode,
        pickup_address: pickupAddress.trim(),
        dropoff_address: dropoffAddress.trim(),
        stops: [],
        format,
        nature,
        nature_detail: nature === "autre" ? natureDetail.trim() : null,
        delai,
        notes: orderNotes,
        contact_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        contact_email: contactEmail.trim(),
        contact_phone: contactPhone.trim(),
        status: "en_attente",
        price_estimate: estimatedPrice,
        return_trip: returnTrip,
        client_type: clientType,
        source: clientType === 'entreprise' && paymentMode === 'fin_de_mois' ? "page_publique" : "attente_validation",
        siret: clientType === 'entreprise' ? siret : null,
        raison_sociale: clientType === 'entreprise' ? (contactName.trim() || raisonSociale) : null,
        adresse_facturation: clientType === 'entreprise' ? adresseFacturation : null,
        tva_number: clientType === 'entreprise' ? tva : null,
      });

    if (error) {
      console.error("Supabase insert error:", error);
      alert("Erreur lors de l'envoi : " + error.message);
      setSubmitting(false);
      return;
    }

    if (clientType === 'entreprise' && paymentMode === 'fin_de_mois') notifyNewOrder(trackingCode); // paiement par carte : alerte après le paiement

    // Client connecté avec un moyen de paiement enregistré : réglé en 1 clic, sans la page Stripe
    // (sauf virement, qui part par facture). Refus ou authentification bancaire : page Stripe ci-dessous.
    if (user && !(clientType === "entreprise" && paymentMode === "fin_de_mois" && debitMethod === "virement")) {
      const oneClick = await payWithSavedMethod(trackingCode, clientType === "entreprise" && paymentMode === "fin_de_mois" ? "fin_de_mois" : "carte");
      if (oneClick.ok) {
        setTrackingCode(trackingCode);
        setSubmitted(true);
        setSubmitting(false);
        clearOrderDraft();
        return;
      }
    }
    try {
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientType,
          service: delai,
          format,
          pickupAddress,
          dropoffAddress,
          orderId: trackingCode,
          email: contactEmail,
          paymentMode: clientType === 'entreprise' ? paymentMode : 'carte',
          debitMethod,
          companyName: clientType === 'entreprise' ? contactName.trim() : '',
          siret: clientType === 'entreprise' ? siret : '',
        })
      });

      const data = await res.json();
      
      if (data.invoiceSent) {
        // Virement : pas de passage par Stripe, la facture avec l'IBAN est partie par email.
        setTrackingCode(trackingCode);
        setSubmitted(true);
        setSubmitting(false);
        clearOrderDraft();
      } else if (data.url) {
        // Brouillon : si le client revient de Stripe pour corriger, tout est encore rempli.
        saveOrderDraft({
          source: "form",
          trackingCode,
          checkoutSessionId: checkoutSessionIdFromUrl(data.url),
          values: {
            clientType, format, nature, natureDetail, delai, pickupAddress, dropoffAddress, contactName, firstName, lastName, contactPhone,
            contactEmail, contactEmailConfirm, notes, pickupDetails, recipientName, scheduledDate, scheduledTime,
            siret, raisonSociale, adresseFacturation, tva, paymentMode, debitMethod,
          },
        });
        trackEvent("order_checkout");
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Erreur inconnue");
      }
    } catch (err: any) {
      console.error("Stripe Checkout Error:", err);
      alert("Erreur lors de l'initialisation du paiement : " + err.message);
      setSubmitting(false);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const prices = estimatedPrice === null ? null : splitTTC(estimatedPrice);

  return (
    <section id="commander" className="border-y border-line bg-paper">
      <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,28px)] py-10">
        <div className="mb-14 text-center">
          {/* Pas de H2 : le plan de l'accueil compte exactement quatre H2. */}
          <p className="text-[clamp(28px,3vw,40px)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
            Commander une course.
          </p>
          <p className="mt-4 text-[16.5px] text-muted max-w-xl mx-auto">
            Service de coursier express. Remplissez ce formulaire pour une estimation et une prise en charge rapide.
          </p>
        </div>

        <div id="commander-form" className="mx-auto max-w-xl bg-paper-card rounded-[4px] p-6 sm:p-10 shadow-sm border border-line relative scroll-mt-24 pb-32">
          {submitted ? (
            <div className="text-center py-16">
              <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-emerald-500">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h3 className="mb-3 text-3xl font-bold text-ink">
                Demande envoyée !
              </h3>
              <p className="text-muted text-lg mb-6 max-w-md mx-auto">
                Un dispatcheur va vous contacter dans les 10 prochaines minutes pour confirmer l'enlèvement.
              </p>
              {clientType === 'entreprise' && paymentMode === 'fin_de_mois' && debitMethod === 'virement' && (
                <p className="text-muted mb-6 max-w-md mx-auto">
                  <strong>Rien à payer aujourd&apos;hui.</strong> La facture avec nos coordonnées bancaires a été envoyée à <strong>{contactEmail}</strong>. À régler sous 30 jours, par virement ou par carte depuis la facture.
                </p>
              )}
              {trackingCode && (
                <div className="mb-8 inline-block rounded-[4px] border border-line bg-paper px-6 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-label mb-1">Code de suivi</p>
                  <p className="text-xl font-extrabold tracking-widest text-ink">{trackingCode}</p>
                </div>
              )}
              {trackingCode && <div className="mx-auto max-w-md"><GuestAccountBox trackingCode={trackingCode} /></div>}
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => { setSubmitted(false); setStep(1); setPickupAddress(""); setDropoffAddress(""); setTrackingCode(null); }}
                  className="bg-black text-white px-8 py-3.5 rounded-[4px] font-semibold hover:bg-gray-800 transition-colors"
                >
                  Nouvelle commande
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Stepper Header */}
              <div className="flex items-center justify-between mb-10 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-paper rounded-full z-0"></div>
                <div 
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#ed5518] rounded-full z-0 transition-all duration-500"
                  style={{ width: `${((step - 1) / 2) * 100}%` }}
                ></div>
                
                {[1, 2, 3].map((s) => (
                  <div 
                    key={s} 
                    className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${
                      step >= s ? 'bg-[#ed5518] text-white shadow-sm shadow-accent/20' : 'bg-paper text-label'
                    }`}
                  >
                    {s}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="min-h-[350px] flex flex-col">
                
                {/* Step 1: Itinéraire */}
                {step === 1 && (
                  <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="mb-8 flex p-1 bg-paper rounded-[4px]">
                      <button 
                        type="button"
                        onClick={() => setClientType('entreprise')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[4px] text-sm font-bold transition-all ${clientType === 'entreprise' ? 'bg-paper-card text-ink shadow-sm' : 'text-muted hover:text-muted'}`}
                      >
                        <Building2 className="w-4 h-4" /> Entreprise
                      </button>
                      <button 
                        type="button"
                        onClick={() => setClientType('particulier')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[4px] text-sm font-bold transition-all ${clientType === 'particulier' ? 'bg-paper-card text-ink shadow-sm' : 'text-muted hover:text-muted'}`}
                      >
                        <User className="w-4 h-4" /> Particulier
                      </button>
                    </div>

                    {clientType === 'particulier' && (
                      <div className="mb-8 p-4 bg-orange-50 border border-orange-100 rounded-[4px] flex gap-3 text-sm text-orange-800">
                        <CreditCard className="w-5 h-5 text-orange-500 shrink-0" />
                        <p>En tant que particulier, <strong>le paiement devra être effectué par carte bancaire</strong> avant la prise en charge de la course.</p>
                      </div>
                    )}
                    {clientType === 'entreprise' && (
                      <div className="mb-8 p-4 bg-paper border border-line rounded-[4px] flex gap-3 text-sm text-ink">
                        <CreditCard className="w-5 h-5 text-accent shrink-0" />
                        <p>Pour les professionnels, <strong>deux modes de règlement : par carte bancaire ou sur facture à 30 jours</strong>. Vous choisirez à la dernière étape.</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3 text-ink font-bold text-lg">
                        <div className="p-2 bg-orange-50 rounded-[4px]"><MapPin className="w-5 h-5 text-[#ed5518]" /></div>
                        Itinéraire de livraison
                      </div>
                      <div className="hidden sm:block bg-orange-50 text-[#ed5518] px-3 py-1.5 rounded-[4px] text-xs font-semibold">
                        Paris & Île-de-France
                      </div>
                    </div>

                    <div data-address-group className="relative pl-10 space-y-8 scroll-mt-20">
                      <div className="absolute left-[15px] top-8 bottom-10 border-l-2 border-dashed border-line"></div>

                      <div className="relative">
                        <div className="absolute -left-[38px] top-1.5 w-6 h-6 rounded-full border-[3px] border-emerald-500 bg-paper-card flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                        </div>
                        <label className="block text-sm font-bold text-ink mb-2">
                          Adresse d'enlèvement <span className="text-[#ed5518]">*</span>
                        </label>
                        <div className="relative mb-3">
                          <AddressAutocomplete 
                            value={pickupAddress} 
                            onChange={setPickupAddress} 
                            placeholder="75008 Paris..." 
                            required 
                          />
                        </div>
                        <div className="flex items-center gap-3 bg-paper-card border border-line rounded-[4px] px-4 py-1 focus-within:border-gray-400 focus-within:ring-2 focus-within:ring-line transition-colors">
                          <Building2 className="w-4 h-4 text-label shrink-0" />
                          <input type="text" value={pickupDetails} onChange={(e) => setPickupDetails(e.target.value)} placeholder="Étage, Digicode ou Bureau..." className="w-full bg-transparent py-3 text-sm focus:outline-none" />
                        </div>
                      </div>

                      <div className="relative">
                        <div className="absolute -left-[38px] top-1.5 w-6 h-6 rounded-full border-[3px] border-[#ed5518] bg-paper-card flex items-center justify-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#ed5518]"></div>
                        </div>
                        <label className="block text-sm font-bold text-ink mb-2">
                          Adresse de livraison <span className="text-[#ed5518]">*</span>
                        </label>
                        <div className="relative mb-3">
                          <AddressAutocomplete 
                            value={dropoffAddress} 
                            onChange={setDropoffAddress} 
                            placeholder="92100 Boulogne..." 
                            required 
                          />
                        </div>
                        <div className="flex items-center gap-3 bg-paper-card border border-line rounded-[4px] px-4 py-1 focus-within:border-gray-400 focus-within:ring-2 focus-within:ring-line transition-colors">
                          <User className="w-4 h-4 text-label shrink-0" />
                          <input type="text" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Destinataire sur place (Nom, Accueil)..." className="w-full bg-transparent py-3 text-sm focus:outline-none" />
                        </div>
                      </div>
                    </div>

                    {showZoneAlert && <UnservedAddressAlert className="mt-6" />}

                    <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-[4px] border border-line px-5 py-4">
                      <input
                        type="checkbox"
                        checked={returnTrip}
                        onChange={(e) => setReturnTrip(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#ed5518]"
                      />
                      <span>
                        <span className="block text-sm font-bold text-ink">Retour à l’adresse d’enlèvement</span>
                        <span className="block text-xs text-muted">
                          À cocher seulement si le colis doit revenir à l’adresse d’enlèvement, par exemple si le destinataire est absent ou refuse le colis. Le coursier repart alors de la dernière adresse de livraison jusqu’à l’adresse d’enlèvement. Ce trajet est facturé 40 % de son prix, en plus de la course. Sans cette case, la course s’arrête à la dernière livraison.
                        </span>
                      </span>
                    </label>

                    {estimatedPrice !== null && (
                      <div className="mt-8 flex items-center justify-between rounded-[4px] border border-orange-100 bg-orange-50/60 px-5 py-4">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600/80">Tarif estimé</div>
                          <div className="text-xs text-muted">Course normale, sans engagement</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-extrabold text-[#ed5518]">{prices && `${eur(prices.ttc)} TTC`}</div>
                          <div className="text-xs font-semibold text-muted">{prices && `dont TVA ${eur(prices.tva)} (${eur(prices.ht)} HT)`}</div>
                          {prices && evening && <div className="text-xs font-semibold text-[#ed5518]">dont supplément soirée (dès 20h) : {eur(EVENING_SURCHARGE_TTC)}</div>}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: Société & Contact */}
                {step === 2 && (
                  <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="flex items-center gap-3 text-ink font-bold text-lg mb-6">
                      <div className="p-2 bg-orange-50 rounded-[4px]"><User className="w-5 h-5 text-[#ed5518]" /></div>
                      Vos informations
                    </div>

                    <div className="space-y-6">
                      {clientType === 'entreprise' && (
                        <div>
                          <label className="block text-sm font-bold text-ink mb-2">
                            SIRET <span className="text-[#ed5518]">*</span>
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={siret}
                              onChange={(e) => { setSiret(e.target.value.replace(/\D/g, "").slice(0, 14)); setTva(""); setFormError(""); }}
                              maxLength={14}
                              placeholder="14 chiffres, vérifié automatiquement"
                              className="w-full bg-paper border border-line rounded-[4px] px-5 py-4 pr-28 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors"
                            />
                            {validatingSiret && (
                              <span className="absolute inset-y-0 right-4 flex items-center text-xs font-semibold text-label">Vérification…</span>
                            )}
                          </div>
                          {tva && (
                            <div className="mt-2 flex flex-col gap-1 rounded-[4px] bg-green-100 p-3 text-green-900 text-sm">
                              <span className="font-bold">✓ {raisonSociale || "Société vérifiée"}</span>
                              <span>TVA : {tva}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {clientType === 'entreprise' && (
                      <div>
                        <label className="block text-sm font-bold text-ink mb-2">
                          Nom de la société <span className="text-[#ed5518]">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            {clientType === 'entreprise' ? (
                              <Building2 className="h-5 w-5 text-label" />
                            ) : (
                              <User className="h-5 w-5 text-label" />
                            )}
                          </div>
                          <input
                            type="text"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Ex: Acme Corp"
                            className="w-full bg-paper border border-line rounded-[4px] pl-12 pr-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors"
                          />
                        </div>
                      </div>
                      )}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-bold text-ink mb-2">Prénom <span className="text-[#ed5518]">*</span></label>
                          <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" placeholder="Jean" className="w-full bg-paper border border-line rounded-[4px] px-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-ink mb-2">Nom <span className="text-[#ed5518]">*</span></label>
                          <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" placeholder="Dupont" className="w-full bg-paper border border-line rounded-[4px] px-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors" />
                        </div>
                      </div>

                      {clientType === 'entreprise' && (
                        <div>
                          <label className="block text-sm font-bold text-ink mb-2">
                            Adresse de facturation <span className="text-[#ed5518]">*</span>
                          </label>
                          <input
                            type="text"
                            value={adresseFacturation}
                            onChange={(e) => setAdresseFacturation(e.target.value)}
                            placeholder="Adresse de facturation"
                            className="w-full bg-paper border border-line rounded-[4px] px-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-bold text-ink mb-2">
                          Téléphone <span className="text-[#ed5518]">*</span>
                        </label>
                        <div className="flex">
                          <div className="bg-paper border border-line border-r-0 rounded-l-[4px] px-4 py-3 flex items-center justify-center gap-2">
                            <span className="text-lg">🇫🇷</span>
                            <span className="text-sm font-medium text-muted">+33</span>
                          </div>
                          <input type="tel" required value={contactPhone} inputMode="tel" maxLength={12} onChange={(e) => setContactPhone((e.target.value.trim().startsWith("+") ? "+" : "") + e.target.value.replace(/\D/g, "").slice(0, e.target.value.trim().startsWith("+") ? 11 : 10))} placeholder="01 23 45 67 89" className="w-full bg-paper border border-line rounded-r-[4px] px-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-bold text-ink mb-2">
                          Email <span className="text-[#ed5518]">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-label" />
                          </div>
                          <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="contact@masociete.com" className="w-full bg-paper border border-line rounded-[4px] pl-12 pr-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors" />
                        </div>
                      </div>
                      {clientType === 'entreprise' && (
                        <div>
                          <label className="block text-sm font-bold text-ink mb-2">
                            Confirmez l'email <span className="text-[#ed5518]">*</span>
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                              <Mail className="h-5 w-5 text-label" />
                            </div>
                            <input type="email" required value={contactEmailConfirm} onChange={(e) => setContactEmailConfirm(e.target.value)} onPaste={(e) => e.preventDefault()} autoComplete="off" placeholder="Retapez votre email (vos factures y seront envoyées)" className="w-full bg-paper border border-line rounded-[4px] pl-12 pr-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 transition-colors" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Détails du colis */}
                {step === 3 && (
                  <div className="flex-1 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3 text-ink font-bold text-lg">
                        <div className="p-2 bg-orange-50 rounded-[4px]"><Package className="w-5 h-5 text-[#ed5518]" /></div>
                        Détails du pli / colis
                      </div>
                      <span className="text-sm font-medium text-label bg-paper px-3 py-1 rounded-full">Max 18 kg</span>
                    </div>

                    <div className="space-y-8">
                      <div>
                        <label className="block text-sm font-bold text-ink mb-1">Que voulez-vous envoyer ? <span className="text-[#ed5518]">*</span></label>
                        <p className="mb-3 text-xs text-muted">Pour préparer le coursier. Le prix reste le même.</p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {ORDER_NATURES.map(({ id, label, Icon }) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => { setNature(id); setFormError(""); }}
                              aria-pressed={nature === id}
                              className={`flex items-center gap-2 rounded-[4px] border-2 px-4 py-3 text-left transition-all ${nature === id ? 'border-[#ed5518] bg-orange-50' : 'border-line bg-paper-card hover:border-line hover:bg-paper'}`}
                            >
                              <Icon className={`h-5 w-5 shrink-0 ${nature === id ? 'text-[#ed5518]' : 'text-label'}`} />
                              <span className={`text-sm font-bold ${nature === id ? 'text-[#ed5518]' : 'text-muted'}`}>{label}</span>
                            </button>
                          ))}
                        </div>
                        {nature === "autre" && (
                          <input
                            type="text"
                            value={natureDetail}
                            onChange={(e) => { setNatureDetail(e.target.value.slice(0, NATURE_DETAIL_MAX)); setFormError(""); }}
                            maxLength={NATURE_DETAIL_MAX}
                            autoFocus
                            placeholder="Précisez ce que vous envoyez (ex. : clés, maquette, pièce détachée…)"
                            aria-label="Précisez ce que vous envoyez"
                            className="mt-2 w-full rounded-[4px] border border-line bg-paper px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-ink mb-3">Format du courrier</label>
                        <div className="grid grid-cols-3 gap-3">
                          <button type="button" onClick={() => setFormat('doc')} className={`flex flex-col items-center justify-center p-4 rounded-[4px] border-2 transition-all ${format === 'doc' ? 'border-[#ed5518] bg-orange-50' : 'border-line bg-paper-card hover:border-line hover:bg-paper'}`}>
                            <Mail className={`w-6 h-6 mb-2 ${format === 'doc' ? 'text-[#ed5518]' : 'text-label'}`} />
                            <span className={`text-sm font-bold ${format === 'doc' ? 'text-[#ed5518]' : 'text-muted'}`}>Pli / Doc</span>
                            <span className={`text-xs mt-1 ${format === 'doc' ? 'text-orange-400/80' : 'text-label'}`}>{'< 1 kg'}</span>
                          </button>
                          <button type="button" onClick={() => setFormat('petit')} className={`flex flex-col items-center justify-center p-4 rounded-[4px] border-2 transition-all ${format === 'petit' ? 'border-[#ed5518] bg-orange-50' : 'border-line bg-paper-card hover:border-line hover:bg-paper'}`}>
                            <Package className={`w-6 h-6 mb-2 ${format === 'petit' ? 'text-[#ed5518]' : 'text-label'}`} />
                            <span className={`text-sm font-bold ${format === 'petit' ? 'text-[#ed5518]' : 'text-muted'}`}>Petit colis</span>
                            <span className={`text-xs mt-1 ${format === 'petit' ? 'text-orange-400/80' : 'text-label'}`}>1 à 10 kg</span>
                          </button>
                          <button type="button" onClick={() => setFormat('volumineux')} className={`flex flex-col items-center justify-center p-4 rounded-[4px] border-2 transition-all ${format === 'volumineux' ? 'border-[#ed5518] bg-orange-50' : 'border-line bg-paper-card hover:border-line hover:bg-paper'}`}>
                            <Truck className={`w-6 h-6 mb-2 ${format === 'volumineux' ? 'text-[#ed5518]' : 'text-label'}`} />
                            <span className={`text-sm font-bold ${format === 'volumineux' ? 'text-[#ed5518]' : 'text-muted'}`}>Volumineux</span>
                            <span className={`text-xs mt-1 ${format === 'volumineux' ? 'text-orange-400/80' : 'text-label'}`}>10 à 18 kg ou encombrant</span>
                          </button>
                        </div>
                        {format === 'volumineux' && <LargeParcelAlert className="mt-3" />}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-ink mb-3">Délai de prise en charge</label>
                        <div className="flex flex-wrap gap-3">
                          <button type="button" onClick={() => setDelai('standard')} disabled={!!hoursErr('standard')} title={hoursErr('standard') ?? undefined} className={`flex items-center gap-2 px-5 py-3 rounded-[4px] transition-all disabled:cursor-not-allowed disabled:opacity-45 ${delai === 'standard' ? 'bg-[#ed5518] text-white shadow-sm shadow-accent/20' : 'bg-paper text-muted hover:bg-line'}`}>
                            <Clock className="w-5 h-5" />
                            <div className="flex flex-col text-left">
                              <span className="font-semibold leading-tight">NORMAL : 3h</span>
                              <span className="text-xs opacity-80">{priceNormal !== null ? `${eur(priceNormal)} TTC` : 'Saisissez les adresses'}</span>
                            </div>
                          </button>
                          <button type="button" onClick={() => setDelai('urgent')} disabled={!!hoursErr('urgent')} title={hoursErr('urgent') ?? undefined} className={`flex items-center gap-2 px-5 py-3 rounded-[4px] transition-all disabled:cursor-not-allowed disabled:opacity-45 ${delai === 'urgent' ? 'bg-[#ed5518] text-white shadow-sm shadow-accent/20' : 'bg-paper text-muted hover:bg-line'}`}>
                            <Zap className="w-5 h-5" />
                            <div className="flex flex-col text-left">
                              <span className="font-semibold leading-tight">URGENT : 1h30</span>
                              <span className="text-xs opacity-80">{priceUrgent !== null ? `${eur(priceUrgent)} TTC` : '+50% du tarif'}</span>
                            </div>
                          </button>
                          <button type="button" onClick={() => setDelai('flash')} disabled={!!hoursErr('flash')} title={hoursErr('flash') ?? undefined} className={`flex items-center gap-2 px-5 py-3 rounded-[4px] transition-all disabled:cursor-not-allowed disabled:opacity-45 ${delai === 'flash' ? 'bg-[#ed5518] text-white shadow-sm shadow-accent/20' : 'bg-paper text-muted hover:bg-line'}`}>
                            <Zap className="w-5 h-5 text-red-500" />
                            <div className="flex flex-col text-left">
                              <span className="font-semibold leading-tight">SUPER : 1h</span>
                              <span className="text-xs opacity-80">{priceFlash !== null ? `${eur(priceFlash)} TTC` : '+100% du tarif'}</span>
                            </div>
                          </button>
                          {clientType === 'entreprise' && hasAccount && (
                            <button type="button" onClick={() => setDelai('navette')} className={`flex items-center gap-2 px-5 py-3 rounded-[4px] transition-all ${delai === 'navette' ? 'bg-[#ed5518] text-white shadow-sm shadow-accent/20' : 'bg-paper text-muted hover:bg-line'}`}>
                              <Calendar className="w-5 h-5" />
                              <span className="font-semibold">Programmée (tarif Normal)</span>
                            </button>
                          )}
                        </div>
                      </div>
                      
                      {delai === 'navette' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                          <div>
                            <label className="block text-xs font-bold text-muted mb-2 uppercase tracking-wide">Date d'enlèvement</label>
                            <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className="w-full bg-paper border border-line rounded-[4px] px-4 py-3 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#ed5518] transition-colors" required />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-muted mb-2 uppercase tracking-wide">Heure</label>
                            <input type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} className="w-full bg-paper border border-line rounded-[4px] px-4 py-3 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#ed5518] transition-colors" required />
                          </div>
                        </div>
                      )}

                      {clientType === 'entreprise' && (
                        <div>
                          <label className="block text-sm font-bold text-ink mb-3">Mode de règlement</label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {([
                              { id: 'carte', label: 'Carte bancaire', sub: '', Icon: CreditCard },
                              { id: 'fin_de_mois', label: 'Dans les 30 jours', sub: 'Règlement sur facture', Icon: Calendar },
                            ] as const).map(({ id, label, sub, Icon }) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setPaymentMode(id)}
                                aria-pressed={paymentMode === id}
                                className={`flex items-center gap-3 px-5 py-3 rounded-[4px] border-2 text-left transition-all ${paymentMode === id ? 'border-[#ed5518] bg-orange-50' : 'border-line bg-paper-card hover:border-line'}`}
                              >
                                <Icon className={`w-5 h-5 shrink-0 ${paymentMode === id ? 'text-[#ed5518]' : 'text-label'}`} />
                                <div className="flex flex-col">
                                  <span className={`font-semibold leading-tight ${paymentMode === id ? 'text-[#ed5518]' : 'text-muted'}`}>{label}</span>
                                  {sub && <span className="text-xs text-muted">{sub}</span>}
                                </div>
                              </button>
                            ))}
                          </div>

                          {paymentMode === 'fin_de_mois' && (
                            <div className="mt-4">
                              <p className="block text-xs font-bold text-muted mb-2 uppercase tracking-wide">Réglé par</p>
                              <div className="flex bg-paper p-1 rounded-[4px]">
                                {([
                                  { id: 'sepa', label: 'Prélèvement' },
                                  { id: 'virement', label: 'Virement' },
                                ] as const).map(({ id, label }) => (
                                  <button
                                    key={id}
                                    type="button"
                                    onClick={() => setDebitMethod(id)}
                                    aria-pressed={debitMethod === id}
                                    className={`flex-1 flex items-center justify-center py-2.5 rounded-[4px] text-sm font-bold transition-all ${debitMethod === id ? 'bg-paper-card text-ink shadow-sm' : 'text-muted hover:text-muted'}`}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                              <DeferredPaymentNote method={debitMethod} />
                            </div>
                          )}
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-bold text-ink mb-2">Consignes au coursier</label>
                        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: Le colis est à l'accueil, demander M. Martin..." className="w-full bg-paper border border-line rounded-[4px] px-5 py-4 text-[15px] focus:outline-none focus:ring-2 focus:ring-line focus:border-gray-400 resize-none transition-colors"></textarea>
                      </div>

                      {/* Récapitulatif Prix */}
                      <div className="bg-orange-50/50 border border-orange-100 rounded-[4px] p-6 mt-4">
                        <h3 className="text-sm font-bold text-ink mb-4 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#ed5518]" />
                          Récapitulatif de votre commande
                        </h3>
                        <div className="space-y-2 text-[14px] text-muted mb-4">
                          <div className="flex justify-between">
                            <span>Départ :</span>
                            <span className="font-medium text-ink truncate max-w-[200px] sm:max-w-[300px]">{pickupAddress || "À renseigner"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Arrivée :</span>
                            <span className="font-medium text-ink truncate max-w-[200px] sm:max-w-[300px]">{dropoffAddress || "À renseigner"}</span>
                          </div>
                          {nature && (
                            <div className="flex justify-between">
                              <span>Envoi :</span>
                              <span className="font-medium text-ink">{natureLabel(nature, natureDetail)}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span>Format :</span>
                            <span className="font-medium text-ink">{format === 'doc' ? 'Pli/Doc' : format === 'petit' ? 'Petit Colis' : 'Volumineux'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Délai :</span>
                            <span className="font-medium text-ink">{delai === 'standard' ? 'Normal' : delai === 'urgent' ? 'Urgent' : delai === 'flash' ? 'Super' : 'Navette'}</span>
                          </div>
                        </div>
                        <div className="border-t border-orange-200/60 pt-4 flex items-end justify-between">
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600/80 mb-0.5">Tarif estimé</div>
                            <div className="text-[11px] text-label mb-1 uppercase tracking-wider font-semibold">Paiement sécurisé</div>
                            <div className="text-xs text-muted font-medium">{clientType === 'entreprise' && paymentMode === 'fin_de_mois' ? (debitMethod === 'virement' ? 'Virement sous 30 jours' : 'Prélèvement sous 30 jours') : 'Réglé par carte'}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-extrabold text-[#ed5518]">
                              {prices ? `${eur(prices.ttc)} TTC` : '-- €'}
                            </div>
                            {prices && (
                              <div className="text-xs font-semibold text-muted">
                                dont TVA {eur(prices.tva)} ({eur(prices.ht)} HT)
                              </div>
                            )}
                            {prices && evening && (
                              <div className="text-xs font-semibold text-[#ed5518]">dont supplément soirée (dès 20h) : {eur(EVENING_SURCHARGE_TTC)}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {formError && (
                  <p role="alert" className="mt-6 rounded-[4px] border-2 border-red-500 bg-red-50 px-5 py-4 text-lg font-bold leading-snug text-red-700">
                    {formError}
                  </p>
                )}

                {/* Footer Buttons */}
                <div className="mt-10 pt-6 border-t border-line flex items-center justify-between">
                  {step > 1 ? (
                    <button 
                      type="button" 
                      onClick={prevStep}
                      className="flex items-center gap-2 px-6 py-3.5 rounded-[4px] text-muted font-semibold hover:bg-paper transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" /> Retour
                    </button>
                  ) : <div></div>}

                  <button
                    id="submit-btn"
                    type="submit"
                    disabled={submitting || checkingAddress || outOfZone}
                    className="flex items-center gap-2 bg-black text-white px-8 py-3.5 rounded-[4px] font-bold hover:bg-gray-800 transition-all shadow-sm hover:shadow-sm hover:-translate-y-0.5 ml-auto disabled:opacity-60"
                  >
                    {submitting
                      ? (clientType === 'entreprise' && paymentMode === 'fin_de_mois' && debitMethod === 'virement' ? 'Envoi de la commande…' : 'Redirection paiement…')
                      : step < 3
                        ? 'Étape suivante'
                        : clientType === 'entreprise' && paymentMode === 'fin_de_mois'
                          ? 'Valider la commande'
                          : 'Commander la course'
                    }
                    {!submitting && (step < 3 ? (
                      <ChevronRight className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 ml-1" />
                    ))}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

