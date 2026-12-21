"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Search,
  Check,
  CheckCircle2,
  Package,
  Box,
  Truck,
  Clock,
  Zap,
  CalendarClock,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Star,
  Plus,
  X,
  Loader2,
  Radio,
} from "lucide-react";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { createClient } from "@/lib/supabase/client";
import { formulaHoursError } from "@/lib/service-hours";
import { parisLocalToISO } from "@/lib/order-schedule";
import { isServedAddress, MAX_FLASH_DELIVERIES, ServiceLevel, isEveningSlot, EVENING_SURCHARGE_TTC, type ExtraStop } from "@/lib/pricing";
import UnservedAddressAlert, { useUnservedAddresses } from "@/components/UnservedAddressAlert";
import LargeParcelAlert from "@/components/LargeParcelAlert";
import { notifyNewOrder } from "@/lib/notify-new-order";
import { fetchSavedMethod, payWithSavedMethod, type SavedMethod } from "@/lib/saved-payment";
import { ORDER_NATURES, NATURE_DETAIL_MAX, natureLabel } from "@/lib/order-nature";
import { isProAccount } from "@/lib/dashboard-nav";
import { priceHTTTC, formatEur, htOf } from "@/lib/price-display";

/* ── Données métier ───────────────────────────────────────────────────── */

const STEPS = ["Trajet", "Format", "Délai", "Validation"] as const;

const FORMATS = [
  { id: "doc", name: "Pli / Document", weight: "Jusqu'à 1 kg", example: "Enveloppe, contrat, clé", vehicle: "Moto express", icon: Package },
  { id: "petit", name: "Petit colis", weight: "1 à 10 kg", example: "Format boîte à chaussures", vehicle: "Moto ou scooter", icon: Box },
  { id: "volumineux", name: "Volumineux", weight: "10 à 18 kg ou encombrant", example: "Carton, pièce encombrante", vehicle: "Moto, top-case 18 kg maximum", icon: Truck },
] as const;

const DELAIS = [
  { id: "standard", name: "Normal 3h", hint: "Tarif de base", icon: Clock },
  { id: "urgent", name: "Urgent 1h30", hint: "+50% du tarif", icon: Zap },
  { id: "flash", name: "Super 1h", hint: "+100% du tarif", icon: Zap },
] as const;

/* Tarif d'affichage (dynamique) */
const eur = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ── Styles partagés ──────────────────────────────────────────────────── */

const INPUT =
  "h-11 w-full rounded-lg border border-line bg-paper-card px-3.5 text-sm font-medium text-ink placeholder:text-label transition-colors hover:border-[#c9c5bd] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15";
const INPUT_SM = INPUT.replace("h-11", "h-10");
const ADDRESS_WRAP =
  "[&_input]:h-11 [&_input]:rounded-lg [&_input]:bg-paper-card [&_input]:py-0 [&_input]:pl-10 [&_input]:pr-3.5 [&_input]:font-medium [&_input]:transition-colors [&_input]:hover:border-[#c9c5bd] [&_input]:focus:ring-2 [&_input]:focus:ring-accent/15";
const LABEL = "label-mono text-xs font-medium text-muted";

type Favorite = { id: string; label: string; address: string };
type Stop = { id: string; address: string; contactName?: string; contactPhone?: string; accessCode?: string; floor?: string; instructions?: string };

/* ── Point de l'itinéraire (défini hors de la page pour ne pas perdre le focus) ── */

function RoutePoint({
  kind,
  label,
  address,
  onAddress,
  contactName,
  contactPhone,
  onContactName,
  onContactPhone,
  favorites,
  onRemove,
  children,
}: {
  kind: "start" | "stop" | "end";
  label: string;
  address: string;
  onAddress: (v: string) => void;
  contactName: string;
  contactPhone: string;
  onContactName: (v: string) => void;
  onContactPhone: (v: string) => void;
  favorites?: Favorite[];
  onRemove?: () => void;
  children?: React.ReactNode;
}) {
  const [favOpen, setFavOpen] = useState(false);
  const node = kind === "start" ? "border-ink bg-white" : kind === "end" ? "border-accent bg-accent" : "border-label bg-white";

  const verified = address.trim().length > 6 && isServedAddress(address);
  const quick = (favorites ?? []).slice(0, 2);

  return (
    <div className="rounded-xl border border-line bg-paper p-4">
      <div className="relative mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.04em] text-ink uppercase">
          <span className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${node}`}>
            {kind === "start" && <span className="h-1.5 w-1.5 rounded-full bg-ink" />}
            {kind === "end" && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            {kind === "stop" && <span className="h-1 w-1 rounded-full bg-label" />}
          </span>
          {label} <span className="text-accent">*</span>
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {quick.map((fav) => (
            <button
              key={fav.id}
              type="button"
              onClick={() => onAddress(fav.address)}
              className="max-w-[120px] truncate rounded-md border border-line bg-white px-2 py-1 text-[10.5px] font-semibold text-ink transition-colors hover:border-accent"
              title={fav.address}
            >
              {fav.label}
            </button>
          ))}
          {favorites && (
            <button
              type="button"
              onClick={() => setFavOpen((o) => !o)}
              aria-expanded={favOpen}
              className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10.5px] font-bold text-accent-dark transition-colors hover:bg-accent/10"
            >
              <Star size={12} strokeWidth={2.5} />
              Mes favoris
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[10.5px] font-bold text-red-600 transition-colors hover:bg-red-50"
            >
              <X size={12} strokeWidth={2.5} />
              Supprimer
            </button>
          )}
        </div>

        {favorites && favOpen && (
          <>
            <button type="button" aria-label="Fermer les favoris" onClick={() => setFavOpen(false)} className="fixed inset-0 z-40 cursor-default" />
            <div className="absolute right-0 top-8 z-50 w-72 overflow-hidden rounded-lg border border-line bg-paper-card shadow-xl">
              {favorites.length === 0 ? (
                <div className="px-4 py-3 text-xs text-muted">
                  Aucune adresse favorite.{" "}
                  <Link href="/dashboard/adresses" className="font-bold text-accent-dark hover:underline">En ajouter</Link>
                </div>
              ) : (
                favorites.map((fav, i) => (
                  <button
                    key={fav.id}
                    type="button"
                    onClick={() => { onAddress(fav.address); setFavOpen(false); }}
                    className={`w-full px-4 py-2.5 text-left transition-colors hover:bg-paper ${i < favorites.length - 1 ? "border-b border-line" : ""}`}
                  >
                    <div className="text-sm font-bold text-ink">{fav.label}</div>
                    <div className="truncate text-xs text-muted">{fav.address}</div>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>

      <div className="relative mb-2">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-3.5 text-accent">
          {kind === "start" ? <Search size={15} /> : <MapPin size={15} />}
        </div>
        <div className={ADDRESS_WRAP}>
          <AddressAutocomplete value={address} onChange={onAddress} required />
        </div>
        {verified && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">Vérifié</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input
          type="text"
          aria-label={`${label} : nom du contact`}
          placeholder="Nom du contact sur place"
          value={contactName}
          onChange={(e) => onContactName(e.target.value)}
          className={INPUT_SM}
        />
        <input
          type="tel"
          aria-label={`${label} : téléphone du contact`}
          placeholder="Téléphone sur place"
          value={contactPhone}
          onChange={(e) => onContactPhone(e.target.value)}
          maxLength={10}
          className={INPUT_SM}
        />
      </div>
      {children}
    </div>
  );
}

/* Infos d'accès facultatives d'un point (lues par le chauffeur) : digicode, étage, instruction. */
function AccessExtras({
  value,
  set,
}: {
  value: { access_code: string; floor: string; instructions: string };
  set: (v: { access_code: string; floor: string; instructions: string }) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <input type="text" value={value.access_code} onChange={(e) => set({ ...value, access_code: e.target.value })} placeholder="Digicode / code d’accès" aria-label="Digicode ou code d’accès" className={INPUT_SM} />
        <input type="text" value={value.floor} onChange={(e) => set({ ...value, floor: e.target.value })} placeholder="Étage" aria-label="Étage" className={INPUT_SM} />
      </div>
      <textarea value={value.instructions} onChange={(e) => set({ ...value, instructions: e.target.value })} rows={2} placeholder="Autre instruction utile (interphone, accès, bâtiment…)" aria-label="Autre instruction utile" className="w-full resize-none rounded-lg border border-line bg-paper-card px-3 py-2 text-sm font-medium text-ink placeholder:text-label focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" />
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────── */

export default function CommanderPage() {
  const [step, setStep] = useState(1);
  const [format, setFormat] = useState<string>("doc");
  const [nature, setNature] = useState("");
  // Moyen de paiement enregistré : la course est réglée en 1 clic, sans la page Stripe.
  const [savedMethod, setSavedMethod] = useState<SavedMethod | null>(null);
  useEffect(() => { fetchSavedMethod().then(setSavedMethod); }, []);
  const [natureDetail, setNatureDetail] = useState("");
  const [natureError, setNatureError] = useState(false);
  const [delai, setDelai] = useState<string>("");
  // Étape 3 : délai, nom et téléphone du demandeur obligatoires
  const [step3Errors, setStep3Errors] = useState<{ delai?: string; name?: string; phone?: string; when?: string }>({});
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  // Course programmée (facultatif) : date et heure d'enlèvement, heure de Paris.
  const whenISO = scheduledDate && scheduledTime ? parisLocalToISO(scheduledDate, scheduledTime) : null;
  // Pro : facture à 30 jours (par défaut) ou carte bancaire tout de suite.
  const [payMode, setPayMode] = useState<"facture" | "carte">("facture");

  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupContactName, setPickupContactName] = useState("");
  const [pickupContactPhone, setPickupContactPhone] = useState("");
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [dropoffContactName, setDropoffContactName] = useState("");
  const [dropoffContactPhone, setDropoffContactPhone] = useState("");
  const [stops, setStops] = useState<Stop[]>([]);
  const [notes, setNotes] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  // Infos d'accès facultatives, par étape (lues par le chauffeur) : mêmes champs que le formulaire public.
  const emptyAccess = { access_code: "", floor: "", instructions: "" };
  const [pickupAccess, setPickupAccess] = useState(emptyAccess);
  const [dropoffAccess, setDropoffAccess] = useState(emptyAccess);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [favoriteAddresses, setFavoriteAddresses] = useState<Favorite[]>([]);
  const [estimatedPrice, setEstimatedPrice] = useState<number | null>(null);
  // Détail du prix : course A → B, puis chaque adresse de livraison en plus (prix au km).
  const [quote, setQuote] = useState<{ base: number; extras: ExtraStop[] } | null>(null);
  // Adresses hors Paris / IDF (enlèvement, étapes, livraison) : pas de tarif ni de commande.
  const allAddresses = [pickupAddress, ...stops.map((st) => st.address ?? ""), dropoffAddress];
  const outOfZone = allAddresses.some((a) => a.trim().length > 0 && !isServedAddress(a));
  const showZoneAlert = useUnservedAddresses(allAddresses);

  // Particulier : paiement par carte immédiat, sans lui aucune course n'est lancée
  const [isPro, setIsPro] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }: any) => {
      setIsPro(isProAccount(user));
      // Demandeur : nom et téléphone du compte pré-remplis, sans écraser une saisie déjà faite.
      const meta = user?.user_metadata ?? {};
      const full = String(meta.full_name ?? "").trim();
      if (full) setContactName((v) => v || full);
      if (meta.phone) setContactPhone((v) => v || String(meta.phone).replace(/[^\d+]/g, "").slice(0, 12));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Livraisons dans l'ordre : étapes remplies, puis livraison finale.
  const deliveries = [...stops.map((st) => (st.address ?? "").trim()).filter(Boolean), dropoffAddress];
  const deliveriesKey = deliveries.join("|");
  const flashAllowed = deliveries.length <= MAX_FLASH_DELIVERIES;

  useEffect(() => {
    if (!pickupAddress || !dropoffAddress || outOfZone) {
      setEstimatedPrice(null);
      setQuote(null);
      return;
    }
    let live = true;
    fetch("/api/pricing/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pickupAddress, deliveries: deliveriesKey.split("|"), service: delai || "standard", when: whenISO }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((r) => {
        if (!live || !r) return;
        setEstimatedPrice(r.total);
        setQuote({ base: r.base, extras: r.extras });
      })
      .catch(() => {});
    return () => { live = false; };
  }, [pickupAddress, dropoffAddress, deliveriesKey, delai, outOfZone, whenISO]);

  // Prix de chaque délai, affichés sur les cartes de l'étape 3.
  const [delaiPrices, setDelaiPrices] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!pickupAddress || !dropoffAddress || outOfZone) { setDelaiPrices({}); return; }
    let live = true;
    Promise.all(
      DELAIS.map((d) =>
        fetch("/api/pricing/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pickupAddress, deliveries: deliveriesKey.split("|"), service: d.id, when: whenISO }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((r) => [d.id, r?.total] as const)
          .catch(() => [d.id, undefined] as const),
      ),
    ).then((entries) => {
      if (live) setDelaiPrices(Object.fromEntries(entries.filter(([, v]) => typeof v === "number")) as Record<string, number>);
    });
    return () => { live = false; };
  }, [pickupAddress, dropoffAddress, deliveriesKey, outOfZone, whenISO]);

  // Super 1 h : au plus 2 adresses de livraison.
  useEffect(() => {
    if (delai === "flash" && !flashAllowed) setDelai("");
  }, [delai, flashAllowed]);

  useEffect(() => {
    supabase.from("addresses").select("id, label, address").then(({ data }: { data: Favorite[] | null }) => {
      if (data) setFavoriteAddresses(data);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addStop = () => setStops([...stops, { id: Math.random().toString(), address: "" }]);
  const removeStop = (id: string) => setStops(stops.filter((s) => s.id !== id));
  const patchStop = (id: string, patch: Partial<Stop>) =>
    setStops(stops.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (outOfZone) return; // adresse hors zone : alerte affichée
    if (step === 2 && (!nature || (nature === "autre" && !natureDetail.trim()))) { setNatureError(true); return; }
    if (step === 3) {
      const errors: { delai?: string; name?: string; phone?: string; when?: string } = {};
      if (!!scheduledDate !== !!scheduledTime) errors.when = "Indiquez la date et l'heure, ou laissez les deux vides.";
      else if (whenISO && new Date(whenISO).getTime() < Date.now()) errors.when = "Cette date est déjà passée.";
      const closing = delai ? formulaHoursError(delai, whenISO) : null;
      if (closing) errors.delai = closing;
      if (!delai) errors.delai = "Choisissez un délai.";
      if (!contactName.trim()) errors.name = "Indiquez votre nom.";
      if (!/^0[1-9]\d{8}$/.test(contactPhone.replace(/[\s.]/g, ""))) errors.phone = "Indiquez un numéro à 10 chiffres.";
      setStep3Errors(errors);
      if (Object.keys(errors).length) return;
    }
    setStep(step + 1);
  };

  const handleConfirm = async (e: React.SyntheticEvent, addMethod = false) => {
    e.preventDefault();
    if (outOfZone) return;
    setSubmitError(null);
    // Une formule dont la livraison dépasserait la fermeture (23 h) n'est pas vendue.
    const hoursProblem = formulaHoursError(delai || "standard", whenISO);
    if (hoursProblem) { setSubmitError(hoursProblem); return; }
    // Pas de commande sans prix : le prix affiché est celui qui sera débité (voir /api/pricing/quote).
    if (estimatedPrice === null) { setSubmitError("Le prix n'est pas encore disponible (calcul en cours ou service de distance indisponible). Patientez quelques secondes puis réessayez."); return; }
    setSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSubmitError("Session expirée. Veuillez vous reconnecter."); setSubmitting(false); return; }

    // SIRET du compte pro (sinon celui de la fiche client) : requis pour le règlement à 30 jours.
    let proSiret = String(user.user_metadata?.siret ?? "").replace(/\D/g, "");
    if (isPro && !proSiret) {
      const { data: client } = await supabase.from("clients").select("siret").eq("id", user.id).maybeSingle();
      proSiret = String(client?.siret ?? "").replace(/\D/g, "");
    }

    // Passage par Stripe à venir : la commande reste cachée (admin, Telegram) jusqu'à validation.
    const awaiting = !isPro || addMethod || payMode === "carte";

    const { data, error } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        pickup_address: pickupAddress,
        dropoff_address: dropoffAddress,
        stops: stops.map(s => ({
          address: s.address,
          contact_name: s.contactName,
          contact_phone: s.contactPhone,
          access_code: s.accessCode?.trim() || null,
          floor: s.floor?.trim() || null,
          instructions: s.instructions?.trim() || null,
        })),
        format,
        nature,
        nature_detail: nature === "autre" ? natureDetail.trim() : null,
        delai,
        notes: `Enlèvement contact: ${pickupContactName} ${pickupContactPhone}\nLivraison contact: ${dropoffContactName} ${dropoffContactPhone}\nNotes: ${notes}`.trim(),
        contact_name: contactName,
        contact_phone: contactPhone,
        pickup_contact_name: pickupContactName.trim() || null,
        pickup_contact_phone: pickupContactPhone.trim() || null,
        pickup_access_code: pickupAccess.access_code.trim() || null,
        pickup_floor: pickupAccess.floor.trim() || null,
        pickup_instructions: pickupAccess.instructions.trim() || null,
        dropoff_contact_name: dropoffContactName.trim() || null,
        dropoff_contact_phone: dropoffContactPhone.trim() || null,
        dropoff_access_code: dropoffAccess.access_code.trim() || null,
        dropoff_floor: dropoffAccess.floor.trim() || null,
        dropoff_instructions: dropoffAccess.instructions.trim() || null,
        delivery_access_code: dropoffAccess.access_code.trim() || null,
        delivery_instructions: dropoffAccess.instructions.trim() || null,
        status: "en_attente",
        client_type: isPro ? "entreprise" : "particulier",
        // Pro connecté : SIRET et coordonnées de facturation du compte, pour la facture à 30 jours.
        ...(isPro ? {
          siret: proSiret || null,
          raison_sociale: String(user.user_metadata?.raison_sociale ?? "").trim() || null,
          adresse_facturation: String(user.user_metadata?.adresse_facturation ?? "").trim() || null,
          tva_number: String(user.user_metadata?.tva_number ?? "").trim() || null,
        } : {}),
        // Sans prix enregistré, la course livrée n'est jamais ajoutée à la facture du pro.
        price_estimate: estimatedPrice,
        scheduled_at: whenISO,
        source: awaiting ? "attente_validation" : "dashboard",
      })
      .select("tracking_code")
      .single();

    if (error) {
      console.error("Erreur de création de commande:", error);
      setSubmitError(`Erreur: ${error.message || "Une erreur est survenue. Veuillez réessayer."}`);
      setSubmitting(false);
      return;
    }

    // Facture à 30 jours : validée tout de suite. Sinon l'alerte part après le paiement (côté serveur).
    if (!awaiting) notifyNewOrder(data.tracking_code);

    // Enregistrement du prélèvement : page Stripe, puis retour ici (voir l'effet « retour de Stripe »).
    if (isPro && addMethod) {
      const res = await fetch("/api/payment-method", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingCode: data.tracking_code }),
      }).catch(() => null);
      const setup = res ? await res.json().catch(() => ({})) : {};
      if (setup.url) { window.location.href = setup.url; return; }
      await abandonOrder(data.tracking_code);
      setSubmitError("La page d'enregistrement du prélèvement est indisponible : la commande n'a pas été envoyée.");
      setSubmitting(false);
      return;
    }

    // Moyen enregistré : débit programmé à 30 jours. Sinon, facture à la livraison.
    if (isPro && payMode === "facture") {
      if (savedMethod) await payWithSavedMethod(data.tracking_code, "fin_de_mois");
      setTrackingCode(data.tracking_code);
      setStep(5);
      setSubmitting(false);
      return;
    }

    {
      // 1 clic : moyen de paiement enregistré, débité directement.
      if (savedMethod && (!isPro || savedMethod.type === "card")) {
        const oneClick = await payWithSavedMethod(data.tracking_code, "carte");
        if (oneClick.ok) {
          setTrackingCode(data.tracking_code);
          setStep(5);
          setSubmitting(false);
          return;
        }
      }
      // Sinon (aucun moyen enregistré, refus, authentification bancaire) : page de paiement Stripe.
      // La course n'est prise en charge qu'après le paiement par carte (webhook Stripe)
      try {
        const res = await fetch("/api/stripe/create-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientType: isPro ? "entreprise" : "particulier",
            service: delai,
            format,
            pickupAddress,
            dropoffAddress,
            orderId: data.tracking_code,
            email: user.email,
            paymentMode: "carte",
          }),
        });
        const payment = await res.json();
        if (!payment.url) throw new Error(payment.error || "Paiement indisponible");
        // l'alerte Telegram part après le paiement (webhook Stripe)
        window.location.href = payment.url;
      } catch (err: any) {
        console.error("Erreur de paiement:", err);
        setSubmitError(`Paiement impossible : ${err.message}. La course n'est pas lancée tant qu'elle n'est pas payée.`);
        setSubmitting(false);
      }
    }
  };

  // Commande jamais validée : annulée, pour ne pas rester en suspens.
  const abandonOrder = (trackingCode: string) =>
    fetch("/api/orders/abandon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackingCode }),
    }).catch(() => null);

  // Retour de Stripe après l'ajout du prélèvement : on le rattache à la commande, puis on l'affiche.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("commande");
    if (!code || !/^OC-[A-Z0-9]{8}$/.test(code)) return;
    (async () => {
      setSubmitting(true);
      if (params.get("moyen") === "ok") {
        // Le moyen devient le moyen par défaut via le webhook Stripe : on l'attend quelques secondes.
        for (let i = 0; i < 8; i++) {
          if (await fetchSavedMethod()) {
            if ((await payWithSavedMethod(code, "fin_de_mois")).ok) { window.location.replace("/dashboard/suivi"); return; }
            break;
          }
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
      await abandonOrder(code);
      window.history.replaceState(null, "", window.location.pathname);
      setSubmitError("Prélèvement non validé : la commande n'a pas été envoyée. Veuillez la refaire.");
      setSubmitting(false);
    })();
  }, []);

  const resetAll = () => {
    setStep(1);
    setPickupAddress(""); setPickupContactName(""); setPickupContactPhone("");
    setDropoffAddress(""); setDropoffContactName(""); setDropoffContactPhone("");
    setStops([]); setFormat("pli"); setNature(""); setNatureDetail("");
    setScheduledDate(""); setScheduledTime(""); setPayMode("facture");
    setTrackingCode(null); setNotes(""); setContactName(""); setContactPhone(""); setDelai(""); setStep3Errors({});
  };

  const currentFormat = FORMATS.find((f) => f.id === format) ?? FORMATS[0];
  const currentDelai = DELAIS.find((d) => d.id === delai) ?? DELAIS[0];
  const delaiDetail = currentDelai.hint;

  const done = step === 5;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-ink bg-paper-card shadow-[0_12px_40px_-12px_rgba(14,15,16,0.25)] [@media(min-height:760px)_and_(min-width:1024px)]:h-[calc(100dvh-160px)]">
      {/* ── Barre supérieure : titre + progression ───────────────────── */}
      <header className="relative flex flex-col gap-4 bg-ink px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-accent" />
        <div className="min-w-0">
          <div className="label-mono flex items-center gap-2 text-xs font-medium text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Nouvelle course · Compte {isPro ? "Pro" : "Particulier"}
          </div>
          <h1 className="mt-1 text-[22px] font-extrabold leading-tight tracking-tight text-white sm:text-2xl">
            Commander une course express
          </h1>
        </div>

        <ol className="flex items-center gap-1.5" aria-label="Progression">
          {STEPS.map((name, i) => {
            const n = i + 1;
            const complete = done || step > n;
            const active = step === n;
            const clickable = !done && step > n;
            const body = (
              <>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    complete
                      ? "bg-green-500 text-white"
                      : active
                      ? "bg-accent-dark text-white"
                      : "border border-white/25 text-white/50"
                  }`}
                >
                  {complete ? <Check size={13} strokeWidth={3} /> : n}
                </span>
                <span
                  className={`text-[13px] font-bold ${active ? "inline text-white" : "hidden lg:inline"} ${
                    !active && complete ? "text-white/80" : ""
                  } ${!active && !complete ? "text-white/45" : ""}`}
                >
                  {name}
                </span>
              </>
            );
            return (
              <li key={name} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden className={`h-px w-3 sm:w-5 ${complete || active ? "bg-white/50" : "bg-white/15"}`} />}
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => setStep(n)}
                    className="flex items-center gap-2 rounded-full py-0.5 pr-1 transition-opacity hover:opacity-70"
                  >
                    {body}
                  </button>
                ) : (
                  <span className="flex items-center gap-2 py-0.5 pr-1" aria-current={active ? "step" : undefined}>
                    {body}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </header>

      {/* ── Confirmation ─────────────────────────────────────────────── */}
      {done && (
        <div className="step-enter flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600 ring-8 ring-green-50/60">
            <CheckCircle2 size={32} strokeWidth={2.25} />
          </div>
          <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-ink">Commande validée</h2>
          <p className="mb-6 max-w-md text-[15px] text-muted">
            Le dispatching a bien pris en compte votre course. Un coursier arrivera sur place sous peu.
          </p>
          {trackingCode && (
            <div className="mb-8 rounded-lg border border-line bg-paper px-8 py-4">
              <p className="label-mono mb-1 text-xs font-medium text-muted">Code de suivi</p>
              <p className="font-mono text-2xl font-bold tracking-[0.2em] text-ink">{trackingCode}</p>
            </div>
          )}
          <div className="mb-8 grid w-full max-w-xl grid-cols-1 gap-3 rounded-lg border border-line bg-paper p-4 text-left sm:grid-cols-3">
            <div>
              <div className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Trajet</div>
              <div className="mt-1 text-[12px] font-bold text-ink">{pickupAddress.split(",").slice(-1)[0].trim() || pickupAddress} → {dropoffAddress.split(",").slice(-1)[0].trim() || dropoffAddress}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">Délai &amp; format</div>
              <div className="mt-1 text-[12px] font-bold text-ink">{currentDelai.name} · {currentFormat.name.split(" ")[0]}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] font-semibold tracking-[0.04em] text-label uppercase">{isPro ? "Facturation pro 30j" : "Paiement"}</div>
              <div className="mt-1 text-[12px] font-bold text-ink">{estimatedPrice !== null ? `${formatEur(estimatedPrice)} € TTC` : "—"}</div>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard/suivi"
              className="flex h-12 items-center justify-center gap-2 rounded-lg border border-line px-7 text-sm font-bold text-ink transition-colors hover:bg-paper hover:text-ink"
            >
              Suivre la course
            </Link>
            <button
              type="button"
              onClick={resetAll}
              className="flex h-12 items-center justify-center gap-2 rounded-lg bg-accent-dark px-7 text-sm font-bold text-white shadow-sm transition-colors hover:bg-accent hover:text-white"
            >
              Nouvelle commande
            </button>
          </div>
        </div>
      )}

      {/* ── Corps : formulaire + récapitulatif ───────────────────────── */}
      {!done && (
        <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_304px] lg:grid-rows-[minmax(0,1fr)]">
          <form
            onSubmit={step === 4 ? handleConfirm : handleNextStep}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div key={step} data-lenis-prevent className="step-enter no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-6 pb-32 sm:px-8">
              {/* ÉTAPE 1 — TRAJET */}
              {step === 1 && (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold tracking-tight text-ink">Où récupérer et livrer ?</h2>
                      <p className="mt-0.5 text-[13px] text-muted">Paris intra-muros et toute l'Île-de-France.</p>
                    </div>
                    <span className="flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold text-accent-dark"><Zap size={12} /> Course dédiée directe</span>
                  </div>

                  <div className="relative flex flex-col gap-3">

                    <RoutePoint
                      kind="start"
                      label="Enlèvement"
                      address={pickupAddress}
                      onAddress={setPickupAddress}
                      contactName={pickupContactName}
                      contactPhone={pickupContactPhone}
                      onContactName={setPickupContactName}
                      onContactPhone={setPickupContactPhone}
                      favorites={favoriteAddresses}
                    >
                      <AccessExtras value={pickupAccess} set={setPickupAccess} />
                    </RoutePoint>

                    {stops.map((stop, index) => (
                      <RoutePoint
                        key={stop.id}
                        kind="stop"
                        label={`Livraison ${index + 1}`}
                        address={stop.address}
                        onAddress={(v) => patchStop(stop.id, { address: v })}
                        contactName={stop.contactName || ""}
                        contactPhone={stop.contactPhone || ""}
                        onContactName={(v) => patchStop(stop.id, { contactName: v })}
                        onContactPhone={(v) => patchStop(stop.id, { contactPhone: v })}
                        onRemove={() => removeStop(stop.id)}
                      >
                        <AccessExtras
                          value={{ access_code: stop.accessCode || "", floor: stop.floor || "", instructions: stop.instructions || "" }}
                          set={(v) => patchStop(stop.id, { accessCode: v.access_code, floor: v.floor, instructions: v.instructions })}
                        />
                      </RoutePoint>
                    ))}

                    <button
                      type="button"
                      onClick={addStop}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#c9c5bd] bg-white text-xs font-semibold text-muted transition-colors hover:border-accent hover:bg-accent/5 hover:text-accent-dark"
                    >
                      <Plus size={14} strokeWidth={2.5} />
                      Ajouter une adresse de livraison
                    </button>

                    <RoutePoint
                      kind="end"
                      label={stops.length ? `Livraison ${stops.length + 1}` : "Livraison"}
                      address={dropoffAddress}
                      onAddress={setDropoffAddress}
                      contactName={dropoffContactName}
                      contactPhone={dropoffContactPhone}
                      onContactName={setDropoffContactName}
                      onContactPhone={setDropoffContactPhone}
                      favorites={favoriteAddresses}
                    >
                      <AccessExtras value={dropoffAccess} set={setDropoffAccess} />
                    </RoutePoint>
                  </div>
                  {showZoneAlert && <UnservedAddressAlert />}
                </div>
              )}

              {/* ÉTAPE 2 — FORMAT */}
              {step === 2 && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-ink">Que faut-il transporter ?</h2>
                    <p className="mt-0.5 text-[13px] text-muted">Pour préparer le coursier. Le prix reste le même.</p>
                  </div>

                  <div role="radiogroup" aria-label="Type d'envoi" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {ORDER_NATURES.map(({ id, label, Icon }) => {
                      const selected = nature === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => { setNature(id); setNatureError(false); }}
                          className={`flex flex-col items-center gap-1.5 rounded-lg border-2 px-3 py-3 text-center text-[13px] font-bold transition-all ${
                            selected ? "border-accent bg-orange-50 text-ink" : "border-line bg-paper-card text-muted hover:border-[#c9c5bd]"
                          }`}
                        >
                          <Icon size={18} className={`shrink-0 ${selected ? "text-accent" : "text-label"}`} />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  {nature === "autre" && (
                    <input
                      type="text"
                      value={natureDetail}
                      onChange={(e) => { setNatureDetail(e.target.value.slice(0, NATURE_DETAIL_MAX)); setNatureError(false); }}
                      maxLength={NATURE_DETAIL_MAX}
                      autoFocus
                      placeholder="Précisez ce que vous envoyez (ex. : clés, maquette, pièce détachée…)"
                      aria-label="Précisez ce que vous envoyez"
                      className="mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30"
                    />
                  )}
                  {natureError && (
                    <p role="alert" className="-mt-2 text-sm font-semibold text-red-600">{nature === "autre" ? "Précisez ce que vous envoyez." : "Choisissez ce que vous envoyez."}</p>
                  )}

                  <div className="mt-2">
                    <h3 className="text-sm font-extrabold text-ink">Format</h3>
                    <p className="mt-0.5 text-[13px] text-muted">Le format détermine le véhicule envoyé : scooter ou moto.</p>
                  </div>

                  <div role="radiogroup" aria-label="Format du colis" className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {FORMATS.map((f) => {
                      const selected = format === f.id;
                      const Icon = f.icon;
                      return (
                        <label
                          key={f.id}
                          className={`relative flex cursor-pointer flex-col rounded-lg border-2 p-5 transition-all focus-within:ring-2 focus-within:ring-accent/30 ${
                            selected ? "border-accent bg-accent/[0.03]" : "border-line bg-paper-card hover:border-[#c9c5bd]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="format"
                            value={f.id}
                            checked={selected}
                            onChange={() => setFormat(f.id)}
                            className="sr-only"
                          />
                          <span
                            className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                              selected ? "border-accent bg-accent text-white" : "border-line bg-paper-card text-transparent"
                            }`}
                          >
                            <Check size={11} strokeWidth={3.5} />
                          </span>
                          <span
                            className={`mb-5 flex h-12 w-12 items-center justify-center rounded-lg transition-colors ${
                              selected ? "bg-accent text-white" : "bg-paper text-muted"
                            }`}
                          >
                            <Icon size={22} strokeWidth={2} />
                          </span>
                          <span className="text-base font-extrabold text-ink">{f.name}</span>
                          <span className="mt-1 text-[13px] font-bold text-accent-dark">{f.weight}</span>
                          <span className="mt-0.5 text-[13px] text-muted">{f.example}</span>
                          <span className="mt-5 flex items-center gap-2 border-t border-line pt-3 text-xs font-semibold text-ink">
                            <Truck size={14} className="shrink-0 text-label" />
                            {f.vehicle}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {format === "volumineux" && <LargeParcelAlert />}
                </div>
              )}

              {/* ÉTAPE 3 — DÉLAI & CONSIGNES */}
              {step === 3 && (
                <div className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-ink">Pour quand ?</h2>
                    <p className="mt-0.5 text-[13px] text-muted">Choisissez le délai, puis précisez vos consignes.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="scheduled-date" className={`${LABEL} mb-1.5 block`}>Date (facultatif)</label>
                      <input id="scheduled-date" type="date" value={scheduledDate} min={new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" })} onChange={(e) => { setScheduledDate(e.target.value); setStep3Errors((er) => ({ ...er, when: undefined, delai: undefined })); }} className={INPUT} />
                    </div>
                    <div>
                      <label htmlFor="scheduled-time" className={`${LABEL} mb-1.5 block`}>Heure d'enlèvement</label>
                      <input id="scheduled-time" type="time" value={scheduledTime} onChange={(e) => { setScheduledTime(e.target.value); setStep3Errors((er) => ({ ...er, when: undefined, delai: undefined })); }} className={INPUT} />
                    </div>
                    {step3Errors.when && <p role="alert" className="col-span-2 text-xs font-semibold text-red-600">{step3Errors.when}</p>}
                  </div>

                  {delai && formulaHoursError(delai, whenISO) && (
                    <p role="alert" className="rounded-lg border-2 border-red-500 bg-red-50 px-5 py-4 text-lg font-bold leading-snug text-red-700">{formulaHoursError(delai, whenISO)}</p>
                  )}

                  <div role="radiogroup" aria-label="Délai souhaité" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {DELAIS.map((d) => {
                      const selected = delai === d.id;
                      const disabled = d.id === "flash" && !flashAllowed;
                      const Icon = d.icon;
                      return (
                        <label
                          key={d.id}
                          className={`flex items-center gap-2.5 rounded-lg border-2 px-3 py-3 transition-all focus-within:ring-2 focus-within:ring-accent/30 ${
                            disabled ? "cursor-not-allowed border-line bg-paper opacity-60"
                              : selected ? "cursor-pointer border-accent bg-accent/[0.03]" : "cursor-pointer border-line bg-paper-card hover:border-[#c9c5bd]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="delai"
                            value={d.id}
                            checked={selected}
                            disabled={disabled}
                            onChange={() => { setDelai(d.id); setStep3Errors((e) => ({ ...e, delai: undefined })); }}
                            className="sr-only"
                          />
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                              selected ? "bg-accent text-white" : "bg-paper text-muted"
                            }`}
                          >
                            <Icon size={18} strokeWidth={2.25} />
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[13px] font-extrabold leading-tight text-ink">{d.name}</span>
                            <span className={`text-xs font-medium ${selected ? "text-accent-dark" : "text-muted"}`}>{disabled ? `${MAX_FLASH_DELIVERIES} adresses max.` : d.hint}</span>
                            {!disabled && delaiPrices[d.id] != null && (
                              <span className="mt-1 font-mono text-[12px] font-bold text-ink">{isPro ? `${formatEur(htOf(delaiPrices[d.id]))} € HT` : `${formatEur(delaiPrices[d.id])} € TTC`}</span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {step3Errors.delai && <p role="alert" className="-mt-2 text-xs font-semibold text-red-600">{step3Errors.delai}</p>}

                  <div className="grid grid-cols-1 gap-4 border-t border-line pt-4 md:grid-cols-2">
                    <div className="flex flex-col">
                      <label htmlFor="notes" className={`${LABEL} mb-1.5 block`}>Consignes au coursier</label>
                      <textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Digicode, remise à l'accueil, étage…"
                        rows={3}
                        className="w-full flex-1 resize-none rounded-lg border border-line bg-paper-card px-3.5 py-2.5 text-sm font-medium text-ink placeholder:text-label transition-colors hover:border-[#c9c5bd] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                      />
                    </div>
                    <div className="flex flex-col gap-2.5">
                      <div>
                        <label htmlFor="contact-name" className={`${LABEL} mb-1.5 block`}>Votre nom (demandeur) *</label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => { setContactName(e.target.value); setStep3Errors((er) => ({ ...er, name: undefined })); }}
                          placeholder="Ex : M. Dupont"
                          aria-invalid={!!step3Errors.name}
                          className={`${INPUT} ${step3Errors.name ? "!border-red-500" : ""}`}
                        />
                        {step3Errors.name && <p role="alert" className="mt-1 text-xs font-semibold text-red-600">{step3Errors.name}</p>}
                      </div>
                      <div>
                        <label htmlFor="contact-phone" className={`${LABEL} mb-1.5 block`}>Votre téléphone *</label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => { setContactPhone(e.target.value); setStep3Errors((er) => ({ ...er, phone: undefined })); }}
                          maxLength={14}
                          placeholder="06 12 34 56 78"
                          aria-invalid={!!step3Errors.phone}
                          className={`${INPUT} ${step3Errors.phone ? "!border-red-500" : ""}`}
                        />
                        {step3Errors.phone && <p role="alert" className="mt-1 text-xs font-semibold text-red-600">{step3Errors.phone}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ÉTAPE 4 — VALIDATION */}
              {step === 4 && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-ink">Vérifiez votre commande</h2>
                    <p className="mt-0.5 text-[13px] text-muted">Un dernier coup d'œil avant l'envoi au dispatching.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <ReviewCard title="Enlèvement" onEdit={() => setStep(1)}>
                      <p className="text-sm font-bold text-ink">{pickupAddress || "Adresse non renseignée"}</p>
                      {(pickupContactName || pickupContactPhone) && (
                        <p className="mt-0.5 text-xs text-muted">{[pickupContactName, pickupContactPhone].filter(Boolean).join(" · ")}</p>
                      )}
                    </ReviewCard>

                    <ReviewCard title="Livraison" onEdit={() => setStep(1)}>
                      <p className="text-sm font-bold text-ink">{dropoffAddress || "Adresse non renseignée"}</p>
                      {(dropoffContactName || dropoffContactPhone) && (
                        <p className="mt-0.5 text-xs text-muted">{[dropoffContactName, dropoffContactPhone].filter(Boolean).join(" · ")}</p>
                      )}
                    </ReviewCard>

                    {stops.length > 0 && (
                      <ReviewCard title={`Livraisons avant la dernière (${stops.length})`} onEdit={() => setStep(1)} wide>
                        <ul className="flex flex-col gap-1">
                          {stops.map((s, i) => (
                            <li key={s.id} className="text-sm font-bold text-ink">
                              <span className="mr-2 font-mono text-xs font-medium text-label">{i + 1}.</span>
                              {s.address || "Adresse non renseignée"}
                            </li>
                          ))}
                        </ul>
                      </ReviewCard>
                    )}

                    <ReviewCard title="Format" onEdit={() => setStep(2)}>
                      {nature && <p className="text-sm font-bold text-ink">{natureLabel(nature, natureDetail)}</p>}
                      <p className="text-sm font-bold text-ink">{currentFormat.name}</p>
                      <p className="mt-0.5 text-xs text-muted">{currentFormat.weight} · {currentFormat.vehicle}</p>
                    </ReviewCard>

                    <ReviewCard title="Délai" onEdit={() => setStep(3)}>
                      <p className="text-sm font-bold text-ink">{currentDelai.name}</p>
                      <p className="mt-0.5 text-xs text-muted">{delaiDetail}</p>
                      {whenISO && <p className="mt-0.5 text-xs font-semibold text-ink">Enlèvement le {scheduledDate.split("-").reverse().join("/")} à {scheduledTime}</p>}
                    </ReviewCard>

                    {(notes || contactName || contactPhone) && (
                      <ReviewCard title="Consignes & contact" onEdit={() => setStep(3)} wide>
                        {notes && <p className="text-sm font-medium text-ink">{notes}</p>}
                        {(contactName || contactPhone) && (
                          <p className="mt-0.5 text-xs text-muted">Demandeur : {[contactName, contactPhone].filter(Boolean).join(" · ")}</p>
                        )}
                      </ReviewCard>
                    )}
                  </div>

                  {isPro && (
                    <fieldset className="flex flex-col gap-3 rounded-lg border border-line p-4">
                      <legend className={`${LABEL} px-1`}>Règlement</legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {([["facture", "Facture à 30 jours"], ["carte", "Carte bancaire"]] as const).map(([id, name]) => (
                          <label key={id} className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-bold text-ink ${payMode === id ? "border-accent bg-orange-50" : "border-line"}`}>
                            <input type="radio" name="payMode" checked={payMode === id} onChange={() => setPayMode(id)} />
                            {name}
                          </label>
                        ))}
                      </div>
                      {payMode === "facture" && (savedMethod ? (
                        <p className="text-xs text-muted">Débit à 30 jours sur {savedMethod.label}. Modifiable dans les paramètres.</p>
                      ) : (
                        <>
                          <button type="button" disabled={submitting || outOfZone} onClick={(e) => handleConfirm(e, true)} className="flex h-11 items-center justify-center gap-2 rounded-lg border-2 border-accent px-4 text-sm font-bold text-accent-dark hover:bg-orange-50 disabled:opacity-60">
                            <Plus size={16} strokeWidth={2.5} />
                            Ajouter mes informations pour le prélèvement
                          </button>
                          <p className="text-xs text-muted">Ce bouton valide la commande et ouvre la page sécurisée Stripe. Sinon, vous recevez la facture à la livraison.</p>
                        </>
                      ))}
                    </fieldset>
                  )}
                </div>
              )}
            </div>

            <div aria-hidden className="pointer-events-none -mt-8 h-8 shrink-0 bg-gradient-to-t from-white to-transparent" />

            {/* ── Pied : navigation ─────────────────────────────────── */}
            <div className="flex items-center justify-between gap-4 border-t border-line bg-paper-card px-5 py-3.5 sm:px-8">
              <div className="flex items-center gap-3">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    aria-label="Retour"
                    className="flex h-11 items-center gap-1.5 rounded-lg border border-line bg-paper-card px-3.5 text-sm font-bold text-ink transition-colors hover:bg-paper sm:px-4"
                  >
                    <ChevronLeft size={16} strokeWidth={2.5} />
                    <span className="hidden sm:inline">Retour</span>
                  </button>
                )}
                <div className="whitespace-nowrap lg:hidden">
                  <span className="label-mono block text-[11px] font-medium text-muted">Tarif estimé</span>
                  {estimatedPrice !== null ? (
                    <>
                      <div className="text-xs font-semibold text-muted">{formatEur(htOf(estimatedPrice))} € HT</div>
                      <span className="text-base font-extrabold text-ink">{formatEur(estimatedPrice)} € TTC</span>
                    </>
                  ) : (
                    <span className="text-base font-extrabold text-ink">-- €</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                {step < 4 ? (
                  <button
                    type="submit"
                    disabled={outOfZone}
                    className="group flex h-11 items-center gap-2 rounded-lg bg-accent-dark px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-accent hover:text-white disabled:opacity-50"
                  >
                    {step === 1 ? "Continuer vers le format" : step === 2 ? "Continuer vers le délai" : "Vérifier la commande"}
                    <ArrowRight size={16} strokeWidth={2.5} className="transition-transform group-hover:translate-x-0.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting || outOfZone}
                    className="flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-accent-dark px-5 text-sm sm:px-6 font-bold text-white shadow-sm transition-colors hover:bg-accent hover:text-white disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Envoi en cours…
                      </>
                    ) : (
                      <>
                        {isPro && payMode === "facture" ? <>Confirmer<span className="hidden sm:inline"> la commande</span></> : savedMethod && (!isPro || savedMethod.type === "card") ? <>Payer<span className="hidden sm:inline"> avec {savedMethod.label}</span></> : <>Payer<span className="hidden sm:inline"> par carte</span></>}
                        <CheckCircle2 size={16} strokeWidth={2.5} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            {submitError && (
              <p role="alert" className="border-t-2 border-red-500 bg-red-50 px-5 py-4 text-base font-bold text-red-700">{submitError}</p>
            )}
          </form>

          {/* ── Récapitulatif live ─────────────────────────────────── */}
          <aside data-lenis-prevent className="hidden min-h-0 flex-col overflow-y-auto bg-ink text-white lg:flex">
            <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-white/10 bg-ink px-6 py-4">
              <span className="label-mono text-[11px] font-medium text-white/60">Récapitulatif en direct</span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]" />
                Dispatch en ligne
              </span>
            </div>

            {/* Trajet : tout le panneau défile, chaque adresse reste visible */}
            <div className="shrink-0 px-6 py-5">
              <div className="relative flex flex-col gap-4 pl-6">
                <span aria-hidden className="absolute bottom-3 left-[7px] top-3 border-l border-dashed border-white/25" />
                <SummaryStop kind="start" label="Enlèvement" value={pickupAddress} />
                {stops.map((s, i) => (
                  <SummaryStop key={s.id} kind="stop" label={`Livraison ${i + 1}`} value={s.address} />
                ))}
                <SummaryStop kind="end" label={stops.length ? `Livraison ${stops.length + 1}` : "Livraison"} value={dropoffAddress} />
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                <div>
                  <dt className="label-mono text-[11px] font-medium text-white/50">Format</dt>
                  <dd className="mt-1 text-sm font-bold leading-snug">{currentFormat.name}</dd>
                  {nature && <dd className="text-xs font-medium text-white/60">{natureLabel(nature, natureDetail)}</dd>}
                </div>
                <div>
                  <dt className="label-mono text-[11px] font-medium text-white/50">Délai</dt>
                  <dd className="mt-1 text-sm font-bold leading-snug">{currentDelai.name}</dd>
                </div>
              </dl>
            </div>

            {/* Tarif */}
            <div className="mt-auto shrink-0 border-t border-white/10 px-6 py-5">
              <span className="label-mono text-xs font-medium text-white/60">Tarif estimé</span>
              <div className="mt-2">
                {estimatedPrice !== null ? (
                  isPro ? (
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[30px] font-extrabold leading-none tracking-tight">{formatEur(htOf(estimatedPrice))} € <span className="text-base">HT</span></span>
                      <span className="font-mono text-[11px] font-semibold text-white/50">{formatEur(estimatedPrice)} € TTC</span>
                    </div>
                  ) : (
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[30px] font-extrabold leading-none tracking-tight">{formatEur(estimatedPrice)} € <span className="text-base">TTC</span></span>
                      <span className="font-mono text-[11px] font-semibold text-white/50">{formatEur(htOf(estimatedPrice))} € HT</span>
                    </div>
                  )
                ) : (
                  <span className="text-[30px] font-extrabold leading-none tracking-tight">-- €</span>
                )}
              </div>
              {estimatedPrice !== null && isEveningSlot(whenISO) && (
                <p className="mt-2 text-xs font-semibold text-accent">dont supplément soirée (dès 20h) : {formatEur(EVENING_SURCHARGE_TTC)} €</p>
              )}
              {quote && quote.extras.length > 0 && (
                <ul className="mt-3 flex flex-col gap-1 border-t border-white/10 pt-3 text-xs text-white/70">
                  <li className="flex justify-between gap-3">
                    <span>Course jusqu&apos;à la livraison 1</span>
                    <span className="font-bold text-white">{formatEur(quote.base)} €</span>
                  </li>
                  {quote.extras.map((e, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span>Livraison {i + 2} · {e.km.toLocaleString("fr-FR")} km</span>
                      <span className="font-bold text-white">{formatEur(e.price)} €</span>
                    </li>
                  ))}
                  <li className="pt-1 text-[11px] text-white/50">Adresse en plus : 3 € par km depuis la précédente (1,50 € en grande couronne), selon le délai.</li>
                </ul>
              )}
              <div className="mt-3 rounded-lg bg-white/5 border border-white/10 p-3 text-xs text-white/80">
                {isPro ? (
                  <>
                    <p className="font-bold text-white mb-1 flex items-center gap-1.5"><CalendarClock size={14} className="text-accent" /> Facture à 30 jours</p>
                    <p>En tant que client pro, vous recevez la facture par e-mail dès la livraison et la réglez sous 30 jours, par carte ou par virement.</p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-white mb-1 flex items-center gap-1.5"><ShieldCheck size={14} className="text-accent" /> Paiement par carte</p>
                    <p>Le paiement par carte bancaire est demandé immédiatement. La course est prise en charge une fois le paiement validé.</p>
                  </>
                )}
              </div>

              <ul className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-white/60">
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} className="shrink-0 text-green-400" />
                  Paiement sécurisé par Stripe
                </li>
                <li className="flex items-center gap-2">
                  <Radio size={14} className="shrink-0 text-green-400" />
                  Suivi GPS temps réel · Support tous les jours, 8h–23h
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

/* ── Petits composants de présentation ────────────────────────────────── */

function ReviewCard({
  title,
  onEdit,
  wide,
  children,
}: {
  title: string;
  onEdit: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-lg border border-line bg-paper-card p-4 ${wide ? "md:col-span-2" : ""}`}>
      <div className="mb-2 flex items-center justify-between">
        <span className="label-mono text-xs font-medium text-muted">{title}</span>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg px-1.5 py-0.5 text-xs font-bold text-accent-dark transition-colors hover:bg-accent/10"
        >
          Modifier
        </button>
      </div>
      {children}
    </div>
  );
}

function SummaryStop({ kind, label, value }: { kind: "start" | "stop" | "end"; label: string; value: string }) {
  return (
    <div className="relative">
      <span
        aria-hidden
        className={`absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
          kind === "end" ? "border-accent bg-accent" : kind === "start" ? "border-white bg-ink" : "border-white/50 bg-ink"
        }`}
      >
        {kind === "start" && <span className="h-1.5 w-1.5 rounded-full bg-paper-card" />}
      </span>
      <div className="label-mono text-[11px] font-medium text-white/50">{label}</div>
      <div className={`mt-0.5 line-clamp-2 text-sm font-semibold leading-snug ${value ? "text-white" : "text-white/30"}`}>
        {value || "À renseigner"}
      </div>
    </div>
  );
}
