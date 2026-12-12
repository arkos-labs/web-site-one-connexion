import type { Metadata } from "next";
import PageSchema from "@/components/PageSchema";

export const metadata: Metadata = {
  title: { absolute: "Contact One Connexion : devis coursier Paris sous 2 h ouvrées" },
  description:
    "Contacter One Connexion pour une course à Paris ou en Île-de-France : décrivez votre envoi, devis sur demande, enlèvement sous 45 min.",
  alternates: { canonical: "/contact" },
  openGraph: {
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ONE CONNEXION - Coursier B2B Paris & Île-de-France" }],
    url: "/contact",
    siteName: "ONE CONNEXION",
    locale: "fr_FR",
    title: "Contact - ONE CONNEXION",
    description:
      "Contactez-nous pour vos livraisons urgentes à Paris et en Île-de-France.",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageSchema path="/contact" name="Contact" pageType="ContactPage">
      {children}
    </PageSchema>
  );
}
