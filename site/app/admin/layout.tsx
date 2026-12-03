"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { ADMIN_NAV_ITEMS, ADMIN_NAV_SECTIONS } from "@/lib/admin-nav";
import { createClient } from "@/lib/supabase/client";
import { PHONE_TEL } from "@/lib/site-content";
import { isRevenueOrder } from "@/lib/revenue";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [pendingCount, setPendingCount] = useState(0);

  // Appareil de l'équipe : le site ne le compte plus dans l'audience (cookie posé à l'ouverture de l'admin).
  useEffect(() => {
    try {
      document.cookie = "oc_interne=1; max-age=31536000; path=/; SameSite=Lax";
    } catch {}
  }, []);

  useEffect(() => {
    const loadPendingCount = async () => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const WEEKDAY_IDS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
      const todayId = WEEKDAY_IDS[new Date().getDay()];

      const [orders, navettes] = await Promise.all([
        supabase.from("orders").select("id, payment_mode, billing_status, source").is("driver_id", null).in("status", ["en_attente", "confirmee"]),
        supabase.from("navettes").select("id", { count: "exact", head: true }).eq("status", "active").contains("days_of_week", [todayId]).or(`driver_id.is.null,last_dispatch_date.is.null,last_dispatch_date.neq.${todayIso}`),
      ]);
      // Badge : commandes payables seulement (même règle que le tableau de bord, lib/revenue.ts).
      const payableOrders = (orders.data ?? []).filter(isRevenueOrder).length;
      setPendingCount(payableOrders + (navettes.count ?? 0));
    };
    loadPendingCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
    router.push("/connexion");
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FBFBFB]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-start gap-8 px-[clamp(20px,4vw,32px)] py-10 lg:flex-row">
        <aside className="hidden w-full shrink-0 lg:block lg:w-[240px]">
          <div className="sticky top-[96px] flex min-h-[calc(100dvh-140px)] flex-col rounded-2xl border border-line bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <nav className="flex flex-1 flex-col gap-5 pt-2">
              {ADMIN_NAV_SECTIONS.map((section) => (
                <div key={section.label} className="flex flex-col gap-0.5">
                  <div className="px-3 pb-1.5 text-[10px] font-bold tracking-[0.08em] text-label uppercase">{section.label}</div>
                  {section.hrefs.map((href) => {
                    const item = ADMIN_NAV_ITEMS.find((i) => i.href === href);
                    if (!item) return null;
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    const badgeCount = item.href === "/admin/dispatch" ? pendingCount : 0;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
                          isActive ? "bg-[#FFF1E8] text-ink" : "text-muted hover:bg-paper hover:text-ink"
                        }`}
                      >
                        <Icon size={15} strokeWidth={2} className={isActive ? "text-accent" : "text-label group-hover:text-ink"} />
                        <span className="flex-1">{item.name}</span>
                        {badgeCount > 0 && (
                          <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-accent-dark px-1.5 text-[10px] font-bold text-white">
                            {badgeCount}
                          </span>
                        )}
                        {isActive && badgeCount === 0 && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-2 border-t border-line pt-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut size={15} strokeWidth={2} />
                Déconnexion
              </button>
              <div className="flex items-center gap-2 px-3 text-[11px] font-medium text-label">
                <ShieldCheck size={12} />
                Session admin sécurisée
              </div>
            </div>
          </div>
        </aside>
        <main className="flex-1 w-full">{children}</main>
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center justify-between gap-2 px-[clamp(20px,4vw,32px)] py-5 text-[12.5px] font-medium text-label sm:flex-row">
          <span>© {new Date().getFullYear()} One Connexion · Système de gestion de navettes et courses privées.</span>
          <div className="flex items-center gap-4">
            <a href={`tel:${PHONE_TEL}`} className="hover:text-ink">Aide &amp; Support</a>
            <span className="text-line">·</span>
            <Link href="/admin/courses" className="hover:text-ink">Documentation Dispatch</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
