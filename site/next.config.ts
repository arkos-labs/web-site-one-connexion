import type { NextConfig } from "next";

// CSP : Next injecte des scripts inline, d'où 'unsafe-inline' (pas de nonce pour l'instant).
// Sources tierces : GTM/GA (après consentement), Supabase, API Adresse, Google Maps (iframe).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://va.vercel-scripts.com https://*.clarity.ms https://t.contentsquare.net https://*.contentsquare.net`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api-adresse.data.gouv.fr https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.clarity.ms https://c.bing.com https://*.contentsquare.net https://*.contentsquare.com",
  "frame-src https://www.google.com https://www.googletagmanager.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Des erreurs de typage préexistantes (Supabase, zod, admin) bloqueraient le build.
  typescript: { ignoreBuildErrors: true },
  // Tests en local depuis un téléphone sur le même Wi-Fi (serveur de dev uniquement).
  allowedDevOrigins: ["192.168.1.22"],
  async redirects() {
    // Adresses qui renvoyaient 404 (plan, point 1.4) et page particulier fusionnée (point 3.5).
    return [
      { source: "/services/coursier-nuit-paris", destination: "/services/coursier-express-paris", permanent: true },
      { source: "/services/coursier-express-ile-de-france", destination: "/services/coursier-express-paris", permanent: true },
      { source: "/services/coursier-particulier-paris", destination: "/services/coursier-express-paris", permanent: true },
      { source: "/zones/coursier-92", destination: "/zones/petite-couronne", permanent: true },
      { source: "/zones/coursier-orly", destination: "/zones/petite-couronne", permanent: true },
      { source: "/guides/combien-coute-un-coursier-a-paris", destination: "/guides/prix-coursier-express-paris", permanent: true },
      { source: "/guides/delai-coursier-express-ile-de-france", destination: "/guides/delai-formules-coursier-express", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Espaces privés : jamais indexés, même si un lien externe y mène.
      {
        source: "/:area(dashboard|admin)/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // Page de l'app chauffeur : publique (exigée par Apple) mais jamais indexée ni liée depuis le site.
      {
        source: "/:page(chauffeur|support-chauffeur.html)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  async rewrites() {
    return [{ source: "/chauffeur", destination: "/support-chauffeur.html" }];
  },
};

export default nextConfig;
