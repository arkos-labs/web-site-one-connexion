"use client";
/**
 * components/OrderModal.tsx
 * Modal de commande rapide — même form que /dashboard/commander,
 * accessible depuis les CTA publics (Header, Hero, etc.)
 */
import { useState, useEffect, useCallback, Fragment } from "react";
import { X, Zap, Clock, User, Building2, ChevronRight, ChevronLeft, CheckCircle2, Check, ShieldCheck, Navigation, FileCheck2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { createAnonClient } from "@/lib/supabase/anon";
import { payWithSavedMethod } from "@/lib/saved-payment";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { checkIdfAddress } from "@/lib/address-idf";
import { splitTTC, isServedAddress, ServiceLevel, isEveningSlot, EVENING_SURCHARGE_TTC } from "@/lib/pricing";
import { formulaHoursError } from "@/lib/service-hours";
import { useRoutePrice } from "@/lib/use-route-price";
import UnservedAddressAlert, { useUnservedAddresses } from "@/components/UnservedAddressAlert";
import LargeParcelAlert from "@/components/LargeParcelAlert";
import { notifyNewOrder } from "@/lib/notify-new-order";
import GuestAccountBox from "@/components/GuestAccountBox";
import DeferredPaymentNote from "@/components/DeferredPaymentNote";
import { saveOrderDraft, loadOrderDraft, clearOrderDraft, checkoutSessionIdFromUrl } from "@/lib/order-draft";
import { ORDER_NATURES, NATURE_DETAIL_MAX, natureLabel } from "@/lib/order-nature";
import { parisLocalToISO, parisDateStr } from "@/lib/order-schedule";
import { trackEvent } from "@/lib/track-event";

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  initialPickup?: string;
  initialDropoff?: string;
  /** Retour de Stripe sans payer : on remet la commande telle que le client l'avait remplie. */
  restoreDraft?: boolean;
}

// Tarifs TTC (TVA 20 % comprise) pour tous les clients.
const eur = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

// Premier jour possible pour un enlèvement programmé (demain, date locale au format AAAA-MM-JJ).
const tomorrowIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const FORMULE_LABEL: Record<string, string> = { standard: "Normal (3 h)", urgent: "Urgent (1 h 30)", flash: "Super (1 h)" };

const FORMULE_MINUTES = { standard: 180, urgent: 90, flash: 60 } as const;
/** Écart toléré : on ne fait pas payer une formule plus chère pour moins de 30 min de différence. */
const TOLERANCE_MIN = 30;
/** Enlèvement d'une course immédiate : en moins de 45 min, avant que le délai de la formule ne commence. */
const PICKUP_LEAD_MIN = 45;

/**
 * Formule adaptée à l'heure de livraison souhaitée : la moins chère dont la durée dépasse le délai
 * de 30 min au plus (Normal dès 2 h 30, Urgent dès 1 h, sinon Super). `minutes` = délai entre le
 * départ (maintenant, ou l'heure d'enlèvement programmée) et l'heure demandée ; `over` = minutes
 * de la formule au-delà de l'heure demandée (0 si elle tient dans le délai).
 */
function suggestFormula(deliveryBefore: string, scheduledDate: string, scheduledTime: string): { id: "standard" | "urgent" | "flash"; minutes: number; over: number; elapsed: number } | null {
  if (!/^\d{1,2}:\d{2}$/.test(deliveryBefore)) return null;
  const day = scheduledDate || parisDateStr();
  const targetIso = parisLocalToISO(day, deliveryBefore);
  // Enlèvement programmé sans heure : départ inconnu, pas de proposition.
  const baseIso = scheduledDate ? (scheduledTime ? parisLocalToISO(scheduledDate, scheduledTime) : null) : new Date().toISOString();
  if (!targetIso || !baseIso) return null;
  // Le délai de la formule court à partir de la remise du colis au coursier. Course immédiate :
  // l'enlèvement peut prendre jusqu'à 45 min, on les retire du temps disponible. Enlèvement
  // programmé : le coursier est là à l'heure choisie, rien à retirer.
  const elapsed = Math.round((new Date(targetIso).getTime() - new Date(baseIso).getTime()) / 60000);
  const minutes = elapsed - (scheduledDate ? 0 : PICKUP_LEAD_MIN);
  const id = minutes + TOLERANCE_MIN >= FORMULE_MINUTES.standard ? "standard" : minutes + TOLERANCE_MIN >= FORMULE_MINUTES.urgent ? "urgent" : "flash";
  return { id, minutes, elapsed, over: Math.max(0, FORMULE_MINUTES[id] - minutes) };
}

const FORMULE_RANK = { standard: 0, urgent: 1, flash: 2 } as const;

/** Une formule plus lente que celle qu'exige l'heure de livraison demandée est refusée (on peut en prendre une plus rapide). */
function isFormulaTooSlow(id: string, suggestion: ReturnType<typeof suggestFormula>): boolean {
  if (!suggestion || suggestion.elapsed <= 0) return false;
  return (FORMULE_RANK[id as keyof typeof FORMULE_RANK] ?? 0) < FORMULE_RANK[suggestion.id];
}

/**
 * Contrôle à chaque étape et à l'envoi, avec l'heure du moment : le client ne peut pas annoncer une
 * livraison à 1 h puis garder la formule à 3 h. Renvoie le message d'erreur, ou null si tout est cohérent.
 */
function deadlineError(deliveryBefore: string, scheduledDate: string, scheduledTime: string, delai: string): string | null {
  if (!deliveryBefore) return null;
  if (scheduledDate && !scheduledTime) return "Indiquez l'heure d'enlèvement : sans elle, nous ne pouvons pas vérifier que votre heure de livraison est tenable.";
  const s = suggestFormula(deliveryBefore, scheduledDate, scheduledTime);
  if (!s) return null;
  if (s.elapsed <= 0) return "L'heure de livraison souhaitée est déjà passée : choisissez une heure plus tardive.";
  if (isFormulaTooSlow(delai, s)) {
    return `Pour une livraison avant ${deliveryBefore.replace(":", " h ")}, la formule ${FORMULE_LABEL[delai]} est trop lente. Choisissez ${FORMULE_LABEL[s.id]} ou plus rapide, ou reculez l'heure de livraison.`;
  }
  return null;
}

export default function OrderModal({ open, onClose, initialPickup = "", initialDropoff = "", restoreDraft = false }: OrderModalProps) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [checkingAddress, setCheckingAddress] = useState(false);
  const [clientType, setClientType] = useState<"entreprise" | "particulier">("entreprise");
  const [format, setFormat] = useState("doc");
  const [nature, setNature] = useState("");
  const [natureDetail, setNatureDetail] = useState("");
  const [delai, setDelai] = useState("standard");
  const [scheduledDate, setScheduledDate] = useState(""); // enlèvement un autre jour (optionnel)
  const [scheduledTime, setScheduledTime] = useState("");
  const [deliveryBefore, setDeliveryBefore] = useState(""); // heure de livraison souhaitée (optionnelle)
  const [pickupAddress, setPickupAddress] = useState(initialPickup);
  const [dropoffAddress, setDropoffAddress] = useState(initialDropoff);
  const [contactName, setContactName] = useState(""); // nom de la société (pro)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactEmailConfirm, setContactEmailConfirm] = useState("");
  const [notes, setNotes] = useState("");
  // Adresse hors Paris / IDF : blocage immédiat, alerte après une courte pause de frappe.
  const outOfZone = [pickupAddress, dropoffAddress].some((a) => a.trim().length > 0 && !isServedAddress(a));
  const showZoneAlert = useUnservedAddresses([pickupAddress, dropoffAddress]);

  // Champs B2B
  const [siret, setSiret] = useState("");
  const [raisonSociale, setRaisonSociale] = useState("");
  const [adresseFacturation, setAdresseFacturation] = useState("");
  const [tva, setTva] = useState("");
  const [validatingSiret, setValidatingSiret] = useState(false);
  const [paymentMode, setPaymentMode] = useState<"carte" | "fin_de_mois">("carte");
  const [debitMethod, setDebitMethod] = useState<"sepa" | "virement">("sepa");

  const supabase = createClient();

  // Pas de tarif hors Paris / Île-de-France ; petite couronne : prix au km (distance par la route).
  const [returnTrip, setReturnTrip] = useState(false);
  const [signatureRequested, setSignatureRequested] = useState(false);
  // Infos d'accès facultatives, par étape (enlèvement / livraison), transmises au chauffeur.
  const emptyAccess = { contact_name: "", contact_phone: "", access_code: "", floor: "", instructions: "" };
  const [pickupAccess, setPickupAccess] = useState(emptyAccess);
  const [dropoffAccess, setDropoffAccess] = useState(emptyAccess);
  const renderAccessBlock = (title: string, value: typeof emptyAccess, set: (v: typeof emptyAccess) => void) => (
    <div className="mt-3 rounded-[4px] border border-line px-3 py-3">
      <div className="text-[13px] font-bold text-ink">{title} <span className="text-[11px] font-normal text-label">(facultatif)</span></div>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input className="rounded-[4px] border border-line px-2.5 py-2 text-[13px]" placeholder="Nom du contact sur place" value={value.contact_name} onChange={(e) => set({ ...value, contact_name: e.target.value })} />
        <input className="rounded-[4px] border border-line px-2.5 py-2 text-[13px]" placeholder="Téléphone sur place" value={value.contact_phone} onChange={(e) => set({ ...value, contact_phone: e.target.value })} />
        <input className="rounded-[4px] border border-line px-2.5 py-2 text-[13px]" placeholder="Digicode / code d’accès" value={value.access_code} onChange={(e) => set({ ...value, access_code: e.target.value })} />
        <input className="rounded-[4px] border border-line px-2.5 py-2 text-[13px]" placeholder="Étage" value={value.floor} onChange={(e) => set({ ...value, floor: e.target.value })} />
      </div>
      <textarea className="mt-2 w-full rounded-[4px] border border-line px-2.5 py-2 text-[13px]" rows={2} placeholder="Autre instruction utile au chauffeur (interphone, accès, bâtiment…)" value={value.instructions} onChange={(e) => set({ ...value, instructions: e.target.value })} />
    </div>
  );
  const [recapOpen, setRecapOpen] = useState(false); // téléphone : détail du récapitulatif déplié
  const [addressFocused, setAddressFocused] = useState(false);
  // Arrêts intermédiaires, livrés avant l'adresse de livraison finale.
  const [stops, setStops] = useState<string[]>([]);
  // Enlèvement programmé : son heure décide du supplément de soirée (dès 20h) ; sinon l'heure de la commande.
  // Date choisie sans heure : minuit pile, que le supplément et le contrôle des horaires ignorent.
  // « Enlèvement à partir de » sans autre jour : c'est aujourd'hui, à cette heure.
  const effDate = scheduledDate || (scheduledTime ? parisDateStr() : "");
  const whenISO = effDate ? parisLocalToISO(effDate, scheduledTime) : null;
  const evening = isEveningSlot(whenISO);
  const estimatedPrice = useRoutePrice(pickupAddress, dropoffAddress, delai as ServiceLevel, returnTrip, stops, whenISO);
  // Prix de chaque délai affiché sur les boutons, dès que les adresses sont saisies.
  const priceNormal = useRoutePrice(pickupAddress, dropoffAddress, "standard", returnTrip, stops, whenISO);
  const priceUrgent = useRoutePrice(pickupAddress, dropoffAddress, "urgent", returnTrip, stops, whenISO);
  const priceFlash = useRoutePrice(pickupAddress, dropoffAddress, "flash", returnTrip, stops, whenISO);

  // Heure de livraison saisie : on sélectionne la formule qui correspond au délai (le client peut ensuite en changer).
  useEffect(() => {
    const s = suggestFormula(deliveryBefore, effDate, scheduledTime);
    if (s) setDelai(s.id);
  }, [deliveryBefore, effDate, scheduledTime]);

  // Mesure du tunnel : ouverture, étape atteinte, erreur de validation, commande enregistrée.
  useEffect(() => { if (open) trackEvent("order_open"); }, [open]);
  useEffect(() => { if (open) trackEvent("order_step", { step }); }, [open, step]);
  useEffect(() => { if (open && formError) trackEvent("order_error", { step, detail: formError }); }, [open, formError, step]);
  useEffect(() => { if (submitted) trackEvent("order_submitted"); }, [submitted]);

  // Reset quand la modal ouvre
  useEffect(() => {
    if (open) {
      setDeliveryBefore("");
      setStep(1);
      setSubmitted(false);
      setSubmitting(false);
      setPickupAddress(initialPickup);
      setDropoffAddress(initialDropoff);

      const draft = restoreDraft ? loadOrderDraft() : null;
      if (draft?.source === "modal") {
        const v = draft.values;
        setClientType(v.clientType ?? "entreprise"); setFormat(v.format ?? "doc"); setNature(v.nature ?? "");
        setNatureDetail(v.natureDetail ?? ""); setDelai(v.delai ?? "standard");
        setPickupAddress(v.pickupAddress ?? ""); setDropoffAddress(v.dropoffAddress ?? "");
        setContactName(v.contactName ?? ""); setFirstName(v.firstName ?? ""); setLastName(v.lastName ?? ""); setContactPhone(v.contactPhone ?? "");
        setContactEmail(v.contactEmail ?? ""); setContactEmailConfirm(v.contactEmailConfirm ?? "");
        setNotes(v.notes ?? ""); setSiret(v.siret ?? ""); setRaisonSociale(v.raisonSociale ?? "");
        setAdresseFacturation(v.adresseFacturation ?? ""); setTva(v.tva ?? "");
        setPaymentMode(v.paymentMode ?? "carte"); setDebitMethod(v.debitMethod ?? "sepa");
        setStep(3); // dernière étape : il corrige et recommande
      }
    }
  }, [open, initialPickup, initialDropoff, restoreDraft]);

  // Retour arrière depuis Stripe : le navigateur restaure la page telle quelle
  // (bfcache), bouton bloqué sur « Redirection… ». On le débloque.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) setSubmitting(false); };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Valider SIRET via API
  const validateSiretHandler = async () => {
    if (!siret.trim()) return;

    setValidatingSiret(true);
    setFormError("");

    try {
      const response = await fetch("/api/validate-siret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siret,
          email: contactEmail || "verif@siret.fr",
          nom_contact: contactName || "Société",
        }),
      });

      const result = await response.json();

      if (result.valid && result.sireneData) {
        setTva(result.sireneData.tva_number || "");
        // Tout est déduit du SIRET : raison sociale et adresse (modifiable)
        setRaisonSociale(result.sireneData.raison_sociale || "");
        if (result.sireneData.raison_sociale) setContactName(result.sireneData.raison_sociale); // nom officiel Sirene
        if (result.sireneData.adresse) setAdresseFacturation(result.sireneData.adresse);
        setFormError("");
      } else {
        setFormError(result.errors?.join(" ") || "SIRET invalide.");
        setTva("");
      }
    } catch (err) {
      setFormError("Erreur lors de la validation du SIRET.");
      setTva("");
    } finally {
      setValidatingSiret(false);
    }
  };

  // Vérification automatique dès que les 14 chiffres du SIRET sont saisis.
  useEffect(() => {
    if (siret.length === 14 && !tva) validateSiretHandler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siret]);

  // Ferme avec Escape
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKey);
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, handleKey]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    // Le bouton n'est pas un submit : `required` n'est jamais appliqué. On vérifie à la main,
    // en refusant aussi les valeurs faites uniquement d'espaces.
    if (outOfZone) return; // adresse hors zone : alerte affichée, pas de commande
    // Heure de livraison et formule doivent rester cohérentes (recalculé avec l'heure actuelle).
    // Une formule dont la livraison dépasse la fermeture (23 h) n'est pas vendue.
    const hoursProblem = formulaHoursError(delai, whenISO);
    if (hoursProblem) {
      setFormError(hoursProblem);
      if (step !== 1) setStep(1);
      return;
    }
    // Enlèvement du jour à une heure déjà passée.
    if (!scheduledDate && scheduledTime && whenISO && new Date(whenISO).getTime() < Date.now() - 60000) {
      setFormError("L'heure d'enlèvement est déjà passée : choisissez une heure plus tardive, ou laissez le champ vide pour un enlèvement dès que possible.");
      if (step !== 1) setStep(1);
      return;
    }
    const deadlineProblem = deadlineError(deliveryBefore, effDate, scheduledTime, delai);
    if (deadlineProblem) {
      const s = suggestFormula(deliveryBefore, effDate, scheduledTime);
      if (s && s.elapsed > 0 && isFormulaTooSlow(delai, s)) setDelai(s.id);
      setFormError(deadlineProblem);
      if (step !== 1) setStep(1);
      return;
    }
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
      if (!firstName.trim() || !lastName.trim()) {
        setFormError("Renseignez votre prénom et votre nom.");
        return;
      }
      if (clientType === "entreprise" && !contactName.trim()) {
        setFormError("Renseignez le nom de la société.");
        return;
      }
      // Validation téléphone : 10 chiffres (0X...) ou +33 (11 chiffres)
      const phoneDigits = contactPhone.replace(/\D/g, "");
      const isValidFR = (phoneDigits.length === 10 && phoneDigits.startsWith("0")) ||
                        (phoneDigits.length === 11 && contactPhone.trim().startsWith("+33"));
      if (!isValidFR) {
        setFormError("Renseignez un numéro de téléphone valide (0X XX XX XX XX ou +33X XX XX XX XX).");
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(contactEmail.trim())) {
        setFormError("Renseignez une adresse email valide.");
        return;
      }

      // Validation B2B si professionnel
      if (clientType === "entreprise") {
        if (!siret.trim()) {
          setFormError("SIRET obligatoire pour une commande professionnelle.");
          return;
        }
        if (!tva) {
          setFormError("SIRET non validé. Cliquez sur 'Vérifier' d'abord.");
          return;
        }
        if (!adresseFacturation.trim()) {
          setFormError("Adresse de facturation obligatoire.");
          return;
        }
      }
    }

    if (step < 3) { setStep(step + 1); return; }
    if (!nature) { setFormError("Choisissez ce que vous envoyez."); return; }
    if (nature === "autre" && !natureDetail.trim()) { setFormError("Précisez ce que vous envoyez."); return; }
    // Pas de commande sans prix : le prix affiché est celui qui sera débité (voir /api/pricing/quote).
    if (estimatedPrice === null) { setFormError("Le prix n'est pas encore disponible (calcul en cours ou service de distance indisponible). Patientez quelques secondes puis réessayez."); return; }

    setSubmitting(true);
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

    // Sans compte : client « visiteur » sans session, la commande part toujours en rôle anon.
    const db = user ? supabase : createAnonClient();
    const { data: orderData, error } = await db
      .from("orders")
      .insert({
        user_id: user?.id ?? null,
        tracking_code: trackingCode,
        pickup_address: pickupAddress.trim(),
        dropoff_address: dropoffAddress.trim(),
        stops: stops.map((s) => s.trim()).filter(Boolean).map((address) => ({ address })),
        format,
        nature,
        nature_detail: nature === "autre" ? natureDetail.trim() : null,
        delai,
        notes: effDate || deliveryBefore
          ? [
              effDate ? `Enlèvement souhaité le ${effDate.split("-").reverse().join("/")}${scheduledTime ? ` à ${scheduledTime}` : ""}` : "",
              deliveryBefore ? `Livraison souhaitée avant ${deliveryBefore.replace(":", "h")}` : "",
              // Même la formule la plus rapide ne tient pas dans le délai demandé : le client en a été prévenu à l'écran.
              (() => { const s = suggestFormula(deliveryBefore, effDate, scheduledTime); return s && s.over > TOLERANCE_MIN ? `⚠ Délai demandé plus court que la formule choisie (${FORMULE_LABEL[delai]}) : livraison avant ${deliveryBefore.replace(":", "h")} non garantie.` : ""; })(),
              notes.trim(),
            ].filter(Boolean).join("\n")
          : notes,
        // Date d'enlèvement programmée : lue par le dashboard admin (onglet « À venir ») et le suivi client.
        scheduled_at: effDate ? parisLocalToISO(effDate, scheduledTime) : null,
        contact_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        contact_email: contactEmail.trim(),
        contact_phone: contactPhone.trim(),
        status: "en_attente",
        price_estimate: estimatedPrice,
        return_trip: returnTrip,
        signature_requested: signatureRequested,
        pickup_contact_name: pickupAccess.contact_name.trim() || null,
        pickup_contact_phone: pickupAccess.contact_phone.trim() || null,
        pickup_access_code: pickupAccess.access_code.trim() || null,
        pickup_floor: pickupAccess.floor.trim() || null,
        pickup_instructions: pickupAccess.instructions.trim() || null,
        dropoff_contact_name: dropoffAccess.contact_name.trim() || null,
        dropoff_contact_phone: dropoffAccess.contact_phone.trim() || null,
        dropoff_access_code: dropoffAccess.access_code.trim() || null,
        dropoff_floor: dropoffAccess.floor.trim() || null,
        dropoff_instructions: dropoffAccess.instructions.trim() || null,
        // Colonnes lues par l'app chauffeur pour la livraison.
        delivery_access_code: dropoffAccess.access_code.trim() || null,
        delivery_instructions: dropoffAccess.instructions.trim() || null,
        client_type: clientType,
        source: clientType === "entreprise" && paymentMode === "fin_de_mois" ? "page_publique" : "attente_validation",
        // Données B2B
        siret: clientType === "entreprise" ? siret : null,
        raison_sociale: clientType === "entreprise" ? (contactName.trim() || raisonSociale) : null,
        adresse_facturation: clientType === "entreprise" ? adresseFacturation : null,
        tva_number: clientType === "entreprise" ? tva : null,
      });

    if (error) {
      console.error("Supabase modal error:", error);
      alert("Erreur : " + error.message);
      setSubmitting(false);
      return;
    }

    if (clientType === "entreprise" && paymentMode === "fin_de_mois") notifyNewOrder(trackingCode); // paiement par carte : alerte et e-mail après le paiement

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
    trackEvent("order_submit");
    try {
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientType,
          service: delai,
          pickupAddress,
          dropoffAddress,
          orderId: trackingCode,
          email: contactEmail,
          paymentMode: clientType === "entreprise" ? paymentMode : "carte",
          debitMethod,
          companyName: clientType === "entreprise" ? (contactName.trim() || raisonSociale.trim()) : "",
          siret: clientType === "entreprise" ? siret : "",
        })
      });

      const data = await res.json();
      
      if (data.invoiceSent) {
        // Virement : pas de passage par Stripe, la facture avec l'IBAN est partie par email.
        setTrackingCode(trackingCode);
        setSubmitted(true);
        clearOrderDraft();
        setSubmitting(false);
      } else if (data.url) {
        trackEvent("order_checkout");
        // Brouillon : si le client revient de Stripe pour corriger, tout est encore rempli.
        saveOrderDraft({
          source: "modal",
          trackingCode,
          checkoutSessionId: checkoutSessionIdFromUrl(data.url),
          values: {
            clientType, format, nature, natureDetail, delai, pickupAddress, dropoffAddress, contactName, firstName, lastName, contactPhone,
            contactEmail, contactEmailConfirm, notes, siret, raisonSociale, adresseFacturation, tva, paymentMode, debitMethod,
          },
        });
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

  const prices = estimatedPrice === null ? null : splitTTC(estimatedPrice);
  const deliverySuggestion = suggestFormula(deliveryBefore, effDate, scheduledTime);

  return (
    <div data-lenis-prevent className="relative z-[100]" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Conteneur de défilement natif */}
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-0 text-center">

          {/* Panneau principal */}
          {/* Téléphone : plein écran, comme une page. Ordinateur : fenêtre centrée. */}
          <div className="relative transform rounded-none sm:rounded-[4px] bg-paper-card text-left shadow-2xl transition-all sm:my-3 w-full sm:max-w-[980px] flex flex-col h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[96dvh] overflow-hidden">

            {/* Header (Fixe) : bandeau clair, filet orange */}
            <div className="shrink-0 border-b border-line bg-paper-card text-ink">
              <span aria-hidden className="block h-[3px] bg-accent" />
              <div className="flex items-start justify-between gap-4 px-6 pt-4">
                <div>
                  <p className="text-[12px] font-medium text-accent">Commande en ligne</p>
                  <h2 id="modal-title" className="mt-1 text-[19px] font-bold leading-tight tracking-[-0.015em]">
                    Course express Paris &amp; Île‑de‑France
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] text-label transition-colors hover:bg-paper hover:text-ink"
                  aria-label="Fermer"
                >
                  <X size={20} />
                </button>
              </div>
              {/* Stepper : trois étapes nommées */}
              <ol className="mt-4 grid grid-cols-3 gap-2 px-6 pb-4">
                {["Itinéraire", "Contact", "Envoi"].map((name, i) => {
                  const s = i + 1;
                  const done = step > s;
                  const current = step === s;
                  return (
                    <li key={name} aria-current={current ? "step" : undefined}>
                      <span className={`block h-[3px] rounded-full transition-colors duration-500 ${step >= s ? "bg-accent" : "bg-line"}`} />
                      <span className={`mt-2 flex items-center gap-2 text-[12px] font-medium ${current ? "text-ink" : done ? "text-muted" : "text-label"}`}>
                        {done ? <Check size={13} className="text-accent" /> : <span className={current ? "text-accent" : ""}>{String(s).padStart(2, "0")}</span>}
                        {name}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Contenu (2 colonnes) */}
            <div className="flex flex-col md:flex-row flex-1 min-h-0">
              
              {/* Colonne Gauche (Formulaire) */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto px-6 pt-6 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {submitted ? (
            <div className="py-12 text-center">
              <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-emerald-500">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="mb-2 text-2xl font-bold text-ink">Demande envoyée !</h3>
              <p className="mb-4 text-muted">
                Un dispatcheur vous contacte dans les 10 prochaines minutes.
              </p>
              {clientType === "entreprise" && paymentMode === "fin_de_mois" && debitMethod === "virement" && (
                <p className="mb-4 text-sm text-muted">
                  <strong>Rien à payer aujourd&apos;hui.</strong> La facture avec nos coordonnées bancaires a été envoyée à <strong>{contactEmail}</strong>. À régler sous 30 jours, par virement ou par carte depuis la facture.
                </p>
              )}
              {trackingCode && (
                <div className="mb-6 rounded-[4px] border border-line bg-paper px-6 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-label mb-1">Code de suivi</p>
                  <p className="text-xl font-extrabold tracking-widest text-ink">{trackingCode}</p>
                </div>
              )}
              {trackingCode && <GuestAccountBox trackingCode={trackingCode} />}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => { setSubmitted(false); setStep(1); }}
                  className="rounded-[4px] border border-line px-6 py-3 text-sm font-semibold text-ink hover:bg-paper transition-colors"
                >
                  Nouvelle commande
                </button>
                <button
                  onClick={onClose}
                  className="rounded-[4px] bg-accent px-6 py-3 text-sm font-bold text-white hover:bg-accent-dark transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <div>
                  <h3 className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">
                    {step === 1 ? "Où et quand ?" : step === 2 ? "Qui commande ?" : "Que faut-il transporter ?"}
                  </h3>
                  <p className="mt-1 text-[14px] text-muted">
                    {step === 1
                      ? "Choisissez la formule et saisissez vos adresses : le prix s’affiche tout de suite."
                      : step === 2
                        ? "Vos coordonnées servent à la confirmation de la course et à la facture."
                        : "Ces précisions préparent le coursier. Le prix ne change pas jusqu’à 18 kg."}
                  </p>
                </div>
                {/* Étape 1 : Itinéraire */}
                {step === 1 && (
                  <div className="flex flex-col gap-4">

                    <div>
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="text-[13px] font-semibold text-ink">Délai de prise en charge</span>
                        <span className="rounded-[4px] bg-paper px-2 py-0.5 text-[11px] font-semibold text-muted">Garantie ponctualité</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'standard', label: 'Normal : 3h', price: priceNormal, fallback: '—' },
                          { id: 'urgent', label: 'Urgent : 1h30', price: priceUrgent, fallback: '—' },
                          { id: 'flash', label: 'Super : 1h', price: priceFlash, fallback: '—' },
                        ].map(({ id, label, price, fallback }) => {
                          const [formule, duree] = label.split(' : ');
                          const selected = delai === id;
                          const closedMsg = formulaHoursError(id, whenISO);
                          const tooSlow = isFormulaTooSlow(id, deliverySuggestion) || !!closedMsg;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => { if (!tooSlow) setDelai(id); }}
                              disabled={tooSlow}
                              aria-pressed={selected}
                              title={closedMsg ?? (tooSlow ? `Trop lent pour une livraison avant ${deliveryBefore.replace(':', ' h ')}` : undefined)}
                              className={`relative flex flex-col items-start gap-0.5 rounded-[4px] border px-3.5 py-3 text-left transition-all ${tooSlow ? 'cursor-not-allowed border-line bg-paper text-label opacity-45' : selected ? 'border-accent bg-accent/5 text-ink ring-1 ring-accent' : 'border-line bg-paper-card text-ink hover:border-label'}`}
                            >
                              {id === 'standard' && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src="/icons/delai-normal.png" alt="" aria-hidden="true" width={32} height={32} className="absolute right-2.5 top-2.5 h-8 w-8" />
                              )}
                              {(id === 'urgent' || id === 'flash') && (
                                <span aria-hidden="true" className="absolute right-2.5 top-2.5 flex h-8 items-center">
                                  {Array.from({ length: id === 'urgent' ? 1 : 2 }).map((_, n) => (
                                    <Zap key={n} size={22} strokeWidth={1.5} className={`fill-yellow-400 text-yellow-500 ${n > 0 ? '-ml-1.5' : ''}`} />
                                  ))}
                                </span>
                              )}
                              {id === 'flash' && (
                                <span className="absolute -top-2 right-2 rounded-[2px] bg-accent px-1.5 py-px text-[10.5px] font-bold tracking-wide text-white">EXPRESS</span>
                              )}
                              <span className={`flex items-center gap-1.5 text-[12px] font-medium ${selected ? 'text-accent-dark' : 'text-muted'}`}>
                                {formule}
                              </span>
                              <span className="text-[15px] font-bold">{duree}</span>
                              <span className="mt-1 text-[19px] font-extrabold leading-none tracking-[-0.02em] tabular-nums">
                                {price !== null ? `${price.toFixed(2).replace('.', ',')} €` : fallback}
                              </span>
                              <span className={`text-[10.5px] text-label`}>TTC</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2.5 flex items-start gap-2 rounded-[4px] bg-paper px-3 py-2.5 text-[12.5px] leading-snug text-muted">
                        <Clock size={15} className="mt-px shrink-0 text-label" />
                        <span>
                          <strong className="font-semibold text-ink">Le délai commence à la remise du colis au coursier.</strong>{" "}
                          L’enlèvement a lieu en moins de 45 minutes, sous réserve de disponibilité au moment de la commande.
                        </span>
                      </p>
                    </div>

                    <div>
                      <label htmlFor="order-scheduled-time" className="mb-2 block text-[13px] font-semibold text-ink">Enlèvement à partir de <span className="font-normal text-label">(optionnel)</span></label>
                      <input
                        id="order-scheduled-time"
                        type="time"
                        min="08:00"
                        max="23:00"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                      />
                      <p className="mt-1 text-[11px] text-muted">Vide : enlèvement dès que possible (en moins de 45 min). Sinon, le coursier est là à cette heure, aujourd’hui ou à la date choisie plus bas.</p>
                    </div>

                    <div>
                      <label htmlFor="order-delivery-before" className="mb-2 block text-[13px] font-semibold text-ink">Livraison souhaitée avant <span className="font-normal text-label">(optionnel)</span></label>
                      <input
                        id="order-delivery-before"
                        type="time"
                        min="08:00"
                        max="23:00"
                        value={deliveryBefore}
                        onChange={(e) => setDeliveryBefore(e.target.value)}
                        className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                      />
                      {deliveryBefore && effDate && !scheduledTime && (
                        <p className="mt-1.5 text-[12px] text-muted">Indiquez aussi l’heure d’enlèvement ci-dessous pour que nous puissions proposer la formule adaptée.</p>
                      )}
                      {deliverySuggestion && (
                        <p className="mt-1.5 text-[12.5px] text-muted" role="status">
                          {deliverySuggestion.elapsed <= 0
                            ? "Cette heure est déjà passée : choisissez une heure plus tardive."
                            : deliverySuggestion.over > TOLERANCE_MIN
                              ? `Notre délai le plus court est de 1 h : formule ${FORMULE_LABEL.flash} sélectionnée, mais une livraison avant ${deliveryBefore.replace(":", " h ")} ne peut pas être garantie.`
                              : <>Pour une livraison avant {deliveryBefore.replace(":", " h ")}{effDate ? "" : " (enlèvement compris)"}, formule adaptée : <strong className="font-semibold text-ink">{FORMULE_LABEL[deliverySuggestion.id]}</strong>{deliverySuggestion.over > 0 ? ` (jusqu’à ${deliverySuggestion.over} min après votre heure)` : ""}.</>}
                        </p>
                      )}
                      <p className="mt-1 text-[11px] text-muted">Notre amplitude va de 8 h à 23 h, 7j/7.</p>
                    </div>

                    <div>
                      <label htmlFor="order-scheduled-date" className="mb-2 block text-[13px] font-semibold text-ink">Enlèvement un autre jour (optionnel)</label>
                      <input
                        id="order-scheduled-date"
                        type="date"
                        min={tomorrowIso()}
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                      />
                      {scheduledDate && !scheduledTime && (
                        <p className="mt-1.5 text-[12px] text-muted">Indiquez l’heure dans « Enlèvement à partir de » ci-dessus.</p>
                      )}
                      <p className="mt-1 text-[11px] text-muted">Laissez vide pour un enlèvement aujourd’hui. Pour demain ou plus tard, choisissez la date.</p>
                    </div>

                    <div data-address-group className="flex scroll-mt-4 flex-col gap-3">
                    {/* Adresse enlèvement */}
                    <div className="relative pl-8" onFocus={() => setAddressFocused(true)} onBlur={() => setAddressFocused(false)}>
                      <div className="absolute left-0 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-[3px] border-ink bg-paper-card">
                        <div className="h-2 w-2 rounded-full bg-ink" />
                      </div>
                      <label className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Adresse d'enlèvement <span className="text-accent">*</span>
                      </label>
                      <AddressAutocomplete
                        value={pickupAddress}
                        onChange={setPickupAddress}
                        placeholder="Rue, ville..."
                        required
                        className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                      />
                      {renderAccessBlock("Infos à l’enlèvement", pickupAccess, setPickupAccess)}
                    </div>

                    {stops.map((stop, i) => (
                      <div key={i} className="relative pl-8">
                        <div className="absolute left-0 top-1.5 h-5 w-5 rounded-full border-[3px] border-gray-400 bg-paper-card" />
                        <div className="mb-1.5 flex items-center justify-between">
                          <label className="block text-[13px] font-semibold text-ink">Arrêt {i + 1}</label>
                          <button type="button" onClick={() => setStops(stops.filter((_, j) => j !== i))} className="text-xs font-semibold text-muted hover:text-red-600">Retirer</button>
                        </div>
                        <AddressAutocomplete
                          value={stop}
                          onChange={(v) => setStops(stops.map((s, j) => (j === i ? v : s)))}
                          placeholder="Adresse de l’arrêt"
                          className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setStops([...stops, ""])}
                      disabled={delai === "flash" && stops.length >= 1}
                      className="self-start pl-8 text-sm font-semibold text-accent hover:underline disabled:cursor-not-allowed disabled:text-label disabled:no-underline"
                    >
                      + Ajouter un arrêt
                    </button>
                    {delai === "flash" && stops.length >= 1 && (
                      <p className="pl-8 text-xs text-muted">En Super 1 h, 2 adresses de livraison au maximum : l’arrêt et la livraison finale.</p>
                    )}

                    {/* Adresse livraison */}
                    <div className="relative pl-8" onFocus={() => setAddressFocused(true)} onBlur={() => setAddressFocused(false)}>
                      <div className="absolute left-0 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-[3px] border-accent bg-paper-card">
                        <div className="h-2 w-2 rounded-full bg-accent" />
                      </div>
                      <label className="mb-1.5 block text-[13px] font-semibold text-ink">
                        Adresse de livraison <span className="text-accent">*</span>
                      </label>
                      <AddressAutocomplete
                        value={dropoffAddress}
                        onChange={setDropoffAddress}
                        placeholder="Rue, ville..."
                        required
                        className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                      />
                      {renderAccessBlock("Infos à la livraison", dropoffAccess, setDropoffAccess)}
                    </div>
                    </div>
                    {/* Pas d'alerte pendant la saisie : seule la liste d'adresses bouge. */}
                    {showZoneAlert && !addressFocused && <UnservedAddressAlert />}

                    <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-[4px] border border-line px-3 py-2.5 transition-colors hover:border-label">
                      <input
                        type="checkbox"
                        checked={signatureRequested}
                        onChange={(e) => setSignatureRequested(e.target.checked)}
                        className="h-4 w-4 accent-[#ed5518]"
                      />
                      <span className="text-[13px] font-semibold text-ink">Signature demandée à la livraison</span>
                    </label>

                  </div>
                )}

                {/* Étape 2 : Contact */}
                {step === 2 && (
                  <div className="flex flex-col gap-3">
                    <div className="flex rounded-[4px] bg-paper p-1">
                      {(["entreprise", "particulier"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setClientType(t)}
                          className={`flex flex-1 items-center justify-center gap-2 rounded-[4px] py-2.5 text-sm font-bold transition-all ${clientType === t ? "bg-paper-card text-ink shadow-sm" : "text-muted hover:text-muted"}`}
                        >
                          {t === "entreprise" ? <Building2 size={15} /> : <User size={15} />}
                          {t === "entreprise" ? "Entreprise" : "Particulier"}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 font-bold text-ink">
                      <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-accent/10"><User size={16} className="text-accent" /></div>
                      Vos informations
                    </div>
                    {clientType === "particulier" && (
                      <p className="rounded-[4px] border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-800">Paiement par carte, sécurisé par Stripe, avant la prise en charge.</p>
                    )}
                    {clientType === "entreprise" && (
                      <p className="rounded-[4px] border border-line bg-paper px-4 py-3 text-sm text-ink">Pros : paiement par carte immédiat, ou sur facture à 30 jours. Choix à la dernière étape.</p>
                    )}
                    <div className="flex flex-col gap-2.5">
                      <div className="grid grid-cols-2 gap-2.5">
                      {clientType === "entreprise" && (
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-ink">SIRET <span className="text-accent">*</span></label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={siret}
                              onChange={(e) => { setSiret(e.target.value.replace(/\D/g, "").slice(0, 14)); setTva(""); setAdresseFacturation(""); setContactName(""); setRaisonSociale(""); }}
                              maxLength={14}
                              placeholder="14 chiffres"
                              className="w-44 shrink-0 rounded-[4px] border border-line bg-paper px-4 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30"
                            />
                            {validatingSiret && (
                              <span className="flex items-center whitespace-nowrap px-2 text-xs text-muted">Vérification…</span>
                            )}
                          </div>
                          {tva && (
                            <span className="mt-2 inline-flex rounded-[4px] border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900">
                              ✓ TVA : {tva}
                            </span>
                          )}
                        </div>
                      )}
                      {clientType === "entreprise" && (
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-ink">Nom de la société <span className="text-accent">*</span></label>
                          {/* Nom officiel du SIRET (Sirene), non modifiable. */}
                          <input type="text" required readOnly value={contactName} placeholder="Rempli depuis le SIRET" className="w-full cursor-not-allowed rounded-[4px] border border-line bg-paper px-4 py-2 text-sm text-muted focus:outline-none" />
                        </div>
                      )}
                      </div>
                      {clientType === "entreprise" && (
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-ink">Adresse de facturation <span className="text-accent">*</span></label>
                          {/* Adresse officielle du SIRET (Sirene), non modifiable : évite une facture adressée ailleurs. */}
                          <input
                            type="text"
                            value={adresseFacturation}
                            readOnly
                            placeholder="Remplie automatiquement depuis le SIRET"
                            className="w-full cursor-not-allowed rounded-[4px] border border-line bg-paper px-4 py-2 text-sm text-muted focus:outline-none"
                          />
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-ink">Prénom <span className="text-accent">*</span></label>
                          <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" placeholder="Jean" className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-ink">Nom <span className="text-accent">*</span></label>
                          <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" placeholder="Dupont" className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="mb-1.5 block text-[13px] font-semibold text-ink">Téléphone<span className="text-accent">*</span></label>
                        <input
                          type="tel"
                          required
                          value={contactPhone}
                          inputMode="tel" maxLength={12} onChange={(e) => setContactPhone((e.target.value.trim().startsWith("+") ? "+" : "") + e.target.value.replace(/\D/g, "").slice(0, e.target.value.trim().startsWith("+") ? 11 : 10))}
                          placeholder="06 12 34 56 78"
                          pattern="^(0[1-9]|(\+33)[1-9])[0-9 ]{8,9}$"
                          title="Numéro français valide : 06 12 34 56 78"
                          className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[13px] font-semibold text-ink">Email <span className="text-accent">*</span></label>
                        <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="contact@societe.fr" className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25" />
                      </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Étape 3 : Colis & délai */}
                {step === 3 && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <div className="mb-2 flex items-baseline justify-between gap-3">
                        <label className="text-[13px] font-semibold text-ink">Que voulez-vous envoyer ? <span className="text-accent">*</span></label>
                        <span className="text-[11px] text-label">Pour préparer le coursier. Même tarif.</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ORDER_NATURES.map(({ id, label }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => { setNature(id); setFormError(""); }}
                            aria-pressed={nature === id}
                            className={`flex items-center gap-1 rounded-[4px] border px-3 py-1.5 text-sm transition-all ${nature === id ? "border-accent bg-accent/5 font-semibold text-accent" : "border-line bg-paper-card text-muted hover:border-line"}`}
                          >
                            {label}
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
                          className="mt-2 w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25"
                        />
                      )}
                    </div>

                    <div>
                      <label className="mb-2 block text-[13px] font-semibold text-ink">Format du courrier <span className="text-accent">*</span></label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: "doc", label: "Pli / Doc", sub: "< 1 kg" },
                          { id: "petit", label: "Petit colis", sub: "1–10 kg" },
                          { id: "volumineux", label: "Volumineux", sub: "10–18 kg / encombrant" },
                        ].map(({ id, label, sub }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setFormat(id)}
                            className={`relative flex min-h-[72px] flex-col items-start justify-center rounded-[4px] border-2 px-3 py-2 text-left transition-all ${format === id ? "border-accent bg-accent/5" : "border-line bg-paper-card hover:border-line"}`}
                          >
                            <span aria-hidden className={`absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full border-2 ${format === id ? "border-accent" : "border-line"}`}>
                              {format === id && <span className="h-2 w-2 rounded-full bg-accent" />}
                            </span>
                            <span className={`text-sm font-semibold ${format === id ? "text-accent" : "text-ink"}`}>{label}</span>
                            <span className={`text-[11px] ${format === id ? "text-accent/70" : "text-label"}`}>{sub}</span>
                          </button>
                        ))}
                      </div>
                      {format === "volumineux" && <LargeParcelAlert className="mt-2" />}
                    </div>

                    {clientType === "entreprise" && (
                      <div>
                        <label className="mb-2 block text-[13px] font-semibold text-ink">Mode de règlement <span className="text-accent">*</span></label>
                        <div className="grid grid-cols-2 gap-2">
                          {([
                            { id: "carte", label: "Carte bancaire", sub: "Paiement immédiat" },
                            { id: "fin_de_mois", label: "Facture sous 30 jours", sub: "Règlement différé" },
                          ] as const).map(({ id, label, sub }) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setPaymentMode(id)}
                              aria-pressed={paymentMode === id}
                              className={`relative flex min-h-[72px] flex-col items-start justify-center rounded-[4px] border-2 px-3 py-2 text-left transition-all ${paymentMode === id ? "border-accent bg-accent/5" : "border-line bg-paper-card hover:border-line"}`}
                            >
                              <span aria-hidden className={`absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full border-2 ${paymentMode === id ? "border-accent" : "border-line"}`}>
                                {paymentMode === id && <span className="h-2 w-2 rounded-full bg-accent" />}
                              </span>
                              <span className={`text-sm font-semibold ${paymentMode === id ? "text-accent" : "text-ink"}`}>
                                {label}
                              </span>
                              <span className={`text-[11px] ${paymentMode === id ? "text-accent/70" : "text-label"}`}>{sub}</span>
                            </button>
                          ))}
                        </div>

                        {paymentMode === "fin_de_mois" && (
                          <div className="mt-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted">Réglé par :</span>
                              {([
                                { id: "sepa", label: "Prélèvement SEPA" },
                                { id: "virement", label: "Virement" },
                              ] as const).map(({ id, label }) => (
                                <button
                                  key={id}
                                  type="button"
                                  onClick={() => setDebitMethod(id)}
                                  aria-pressed={debitMethod === id}
                                  className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all ${debitMethod === id ? "bg-accent text-white" : "bg-paper text-muted hover:bg-line"}`}
                                >
                                  {debitMethod === id && <Check size={12} />}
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
                      <label className="mb-1.5 block text-[13px] font-semibold text-ink">Consignes au coursier <span className="font-normal text-label">(optionnel)</span></label>
                      <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex : code 4821B, bâtiment C, 3e étage" className="w-full rounded-[4px] border border-line bg-paper-card px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-label transition-colors hover:border-label focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/25" />
                      <p className="mt-1.5 text-[12px] text-muted">Code d&apos;accès ou interphone, bâtiment et étage, et qui prévenir à l&apos;arrivée (nom ou téléphone sur place).</p>
                    </div>

                  </div>
                )}

              </form>
            </>
          )}
                </div>

                {formError && (
                  <p role="alert" className="mx-6 mb-2 rounded-[4px] border-2 border-red-500 bg-red-50 px-4 py-3 text-base font-bold leading-snug text-red-700">
                    {formError}
                  </p>
                )}

                {/* Récapitulatif (téléphone) : toujours visible en bas, détail au toucher */}
                {!submitted && (
                  <div className="md:hidden shrink-0 border-t border-line bg-paper-card text-ink">
                    {recapOpen && (
                      <div className="max-h-[40dvh] overflow-y-auto border-b border-line px-6 py-4 text-[13px]">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                          <dt className="text-label">Enlèvement</dt>
                          <dd className={`text-right font-semibold ${pickupAddress ? "" : "text-label"}`}>{pickupAddress || "À renseigner"}</dd>
                          {stops.filter((s) => s.trim()).map((s, i) => (
                            <Fragment key={i}>
                              <dt className="text-label">Arrêt {i + 1}</dt>
                              <dd className="text-right font-semibold">{s}</dd>
                            </Fragment>
                          ))}
                          <dt className="text-label">Livraison</dt>
                          <dd className={`text-right font-semibold ${dropoffAddress ? "" : "text-label"}`}>{dropoffAddress || "À renseigner"}</dd>
                          <dt className="text-label">Format</dt>
                          <dd className="text-right font-semibold">{format === 'doc' ? 'Pli / Doc' : format === 'petit' ? 'Petit colis' : 'Volumineux'}</dd>
                          {nature && (
                            <>
                              <dt className="text-label">Envoi</dt>
                              <dd className="text-right font-semibold">{natureLabel(nature, natureDetail)}</dd>
                            </>
                          )}
                          {prices && (
                            <>
                              <dt className="text-label">Prix HT</dt>
                              <dd className="text-right font-semibold">{eur(prices.ht)}</dd>
                              <dt className="text-label">TVA (20 %)</dt>
                              <dd className="text-right font-semibold">{eur(prices.tva)}</dd>
                            </>
                          )}
                        </dl>
                        <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-[4px] border border-line px-3 py-2.5">
                          <input
                            type="checkbox"
                            checked={returnTrip}
                            onChange={(e) => setReturnTrip(e.target.checked)}
                            className="h-4 w-4 accent-[#ed5518]"
                          />
                          <span className="text-[13px] font-semibold text-ink">Retour à l’adresse d’enlèvement (40 %)</span>
                        </label>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setRecapOpen((o) => !o)}
                      aria-expanded={recapOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-3 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block text-[12px] font-medium text-label">Tarif estimé</span>
                        <span className="block truncate text-[12px] text-muted">
                          {delai === 'standard' ? 'Normal (3 h)' : delai === 'urgent' ? 'Urgent (1 h 30)' : 'Super (1 h)'}
                          {returnTrip ? " · avec retour" : ""}{evening ? ` · dont supplément soirée ${eur(EVENING_SURCHARGE_TTC)}` : ""} · {clientType === "entreprise" && paymentMode === "fin_de_mois" ? "facture 30 jours" : "paiement par carte"}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="text-[22px] font-extrabold leading-none tracking-[-0.02em] tabular-nums">
                          {prices ? eur(prices.ttc) : "-- €"}
                          {prices && <span className="ml-1 text-[11px] font-semibold tracking-normal text-muted">TTC</span>}
                        </span>
                        <ChevronRight size={18} className={`text-accent transition-transform ${recapOpen ? "rotate-90" : "-rotate-90"}`} />
                      </span>
                    </button>
                  </div>
                )}

                {/* Footer Fixe (Navigation) */}
                {!submitted && (
                  <div className="shrink-0 flex items-center justify-between gap-3 border-t border-line bg-paper-card px-6 py-4 shadow-[0_-8px_20px_-12px_rgba(0,0,0,0.18)]">
                    {step > 1 ? (
                      <button type="button" onClick={() => setStep(step - 1)} className="flex items-center gap-1.5 rounded-[4px] border border-line px-4 py-3 text-sm font-semibold text-ink hover:border-ink transition-colors">
                        <ChevronLeft size={16} /> Retour
                      </button>
                    ) : <div />}
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting || checkingAddress || outOfZone}
                      className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-[4px] bg-accent px-7 py-3.5 text-[15px] font-bold text-white hover:bg-accent-dark transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                    >
                      {submitting
                        ? (clientType === "entreprise" && paymentMode === "fin_de_mois" && debitMethod === "virement" ? "Envoi…" : "Redirection…")
                        : step < 3
                          ? "Étape suivante"
                          : clientType === "entreprise" && paymentMode === "fin_de_mois" ? "Valider la commande" : "Commander"}
                      {!submitting && (step < 3 ? <ChevronRight size={16} /> : <CheckCircle2 size={16} />)}
                    </button>
                  </div>
                )}
              </div>

              {/* Récapitulatif (Droite - Desktop Uniquement) */}
              <aside className="hidden md:flex w-[320px] shrink-0 flex-col overflow-y-auto border-l border-line bg-paper p-6 text-ink">
                <p className="text-[12px] font-medium text-label">Votre course</p>

                {/* Trajet : départ, arrêts, arrivée sur une même ligne */}
                <ol className="relative mt-4 flex flex-col gap-4 pl-6">
                  <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-line" />
                  <li className="relative">
                    <span aria-hidden className="absolute -left-6 top-0.5 flex h-[15px] w-[15px] items-center justify-center rounded-full border-2 border-ink bg-paper">
                      <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                    </span>
                    <span className="block text-[12px] font-medium text-label">Enlèvement</span>
                    <span className={`block text-[14px] font-medium leading-snug ${pickupAddress ? "text-ink" : "text-label"}`}>{pickupAddress || "À renseigner"}</span>
                  </li>
                  {stops.filter((s) => s.trim()).map((s, i) => (
                    <li key={i} className="relative">
                      <span aria-hidden className="absolute -left-6 top-0.5 h-[15px] w-[15px] rounded-full border-2 border-label bg-paper" />
                      <span className="block text-[12px] font-medium text-label">Arrêt {i + 1}</span>
                      <span className="block text-[14px] font-medium leading-snug text-ink">{s}</span>
                    </li>
                  ))}
                  <li className="relative">
                    <span aria-hidden className="absolute -left-6 top-0.5 flex h-[15px] w-[15px] items-center justify-center rounded-full border-2 border-accent bg-paper">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    </span>
                    <span className="block text-[12px] font-medium text-label">Livraison</span>
                    <span className={`block text-[14px] font-medium leading-snug ${dropoffAddress ? "text-ink" : "text-label"}`}>{dropoffAddress || "À renseigner"}</span>
                  </li>
                  {returnTrip && (
                    <li className="relative">
                      <span aria-hidden className="absolute -left-6 top-0.5 h-[15px] w-[15px] rounded-full border-2 border-label bg-paper" />
                      <span className="block text-[12px] font-medium text-label">Retour</span>
                      <span className="block text-[14px] font-medium leading-snug text-ink">À l’adresse d’enlèvement (40 % de la course)</span>
                    </li>
                  )}
                </ol>

                <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-[4px] border border-line px-3 py-2.5 transition-colors hover:border-label">
                  <input
                    type="checkbox"
                    checked={returnTrip}
                    onChange={(e) => setReturnTrip(e.target.checked)}
                    className="h-4 w-4 accent-[#ed5518]"
                  />
                  <span className="text-[13px] font-semibold text-ink">Retour à l’adresse d’enlèvement (40 %)</span>
                </label>


                {/* Détail de la commande */}
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-line pt-4 text-[13px]">
                  <dt className="text-label">Formule</dt>
                  <dd className="text-right font-semibold">{delai === 'standard' ? 'Normal (3 h)' : delai === 'urgent' ? 'Urgent (1 h 30)' : 'Super (1 h)'}</dd>
                  <dt className="text-label">Format</dt>
                  <dd className="text-right font-semibold">{format === 'doc' ? 'Pli / Doc' : format === 'petit' ? 'Petit colis' : 'Volumineux'}</dd>
                  {nature && (
                    <>
                      <dt className="text-label">Envoi</dt>
                      <dd className="text-right font-semibold">{natureLabel(nature, natureDetail)}</dd>
                    </>
                  )}
                  {evening && (
                    <>
                      <dt className="text-label">Supplément soirée (dès 20h)</dt>
                      <dd className="text-right font-semibold">+ {eur(EVENING_SURCHARGE_TTC)}</dd>
                    </>
                  )}
                </dl>

                {/* Prix */}
                <div className="mt-auto pt-6">
                  <div className="border-t border-line pt-5">
                    <p className="text-[12px] font-medium text-label">Tarif estimé</p>
                    <p className="mt-1 whitespace-nowrap text-[34px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">
                      {prices ? eur(prices.ttc) : "-- €"}
                      {prices && <span className="ml-1.5 text-[13px] font-semibold tracking-normal text-muted">TTC</span>}
                    </p>
                    {prices && (
                      <p className="mt-1.5 text-[12px] text-muted">dont TVA {eur(prices.tva)} · {eur(prices.ht)} HT</p>
                    )}
                    <p className="mt-1 text-[12px] text-muted">{clientType === "entreprise" && paymentMode === "fin_de_mois" ? (debitMethod === "virement" ? "Virement sous 30 jours" : "Prélèvement sous 30 jours") : "Règlement sécurisé par carte"}</p>
                  </div>

                  {/* Garanties */}
                  <ul className="mt-5 grid gap-2.5 border-t border-line pt-4 text-[12.5px] text-ink">
                    {[
                      { Icon: ShieldCheck, text: "Marchandise assurée du départ à la remise" },
                      { Icon: Navigation, text: "Suivi de la course en direct" },
                      { Icon: FileCheck2, text: "Remise en main propre, horodatée et nominative" },
                    ].map(({ Icon, text }) => (
                      <li key={text} className="flex items-start gap-2.5">
                        <Icon size={15} className="mt-px shrink-0 text-accent" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
