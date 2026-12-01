"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Phone, Search, ShieldCheck } from "lucide-react";
import { ADMIN_NAV_ITEMS, ADMIN_NAV_SECTIONS, type AdminNavItem } from "@/lib/admin-nav";
import { createClient } from "@/lib/supabase/client";
import { PHONE_TEL, PHONE_DISPLAY } from "@/lib/site-content";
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
      <div className="border-b border-white/10 bg-ink">
        <div className="mx-auto flex w-full max-w-[1280px] items-center gap-4 px-[clamp(20px,4vw,32px)] py-3">
          <div className="hidden min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-[13px] text-white/50 md:flex md:max-w-md">
            <Search size={14} />
            <span className="truncate">Rechercher course, chauffeur, client…</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <a href={`tel:${PHONE_TEL}`} className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 font-mono text-[12.5px] font-semibold text-white sm:flex">
              <Phone size={13} className="text-accent" />
              {PHONE_DISPLAY}
            </a>
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-white">
              <Bell size={15} />
              {pendingCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">{pendingCount}</span>}
            </span>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-[12px] font-bold text-white">AD</span>
              <div className="hidden leading-tight sm:block">
                <div className="text-[13px] font-bold text-white">Admin</div>
                <div className="text-[11px] text-white/50">Dispatch Lead</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-start gap-8 px-[clamp(20px,4vw,32px)] py-8 lg:flex-row">
        <aside className="hidden w-full shrink-0 lg:block lg:w-[240px]">
          <div className="sticky top-[96px] flex flex-col gap-4">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-line p-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-extrabold tracking-tight text-ink uppercase">One Connexion</span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-label uppercase">Espace admin · v2.4</span>
                </div>
              </div>

              <nav className="flex flex-col gap-4 p-3">
                {ADMIN_NAV_SECTIONS.map((section) => (
                  <div key={section.title} className="flex flex-col gap-0.5">
                    <div className="px-3 pb-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-label uppercase">{section.title}</div>
                    {section.names
                      .map((n) => ADMIN_NAV_ITEMS.find((i) => i.name === n))
                      .filter((i): i is AdminNavItem => !!i)
                      .map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;
                        const badgeCount = item.href === "/admin/courses" ? pendingCount : 0;
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold transition-all ${
                              isActive ? "bg-accent/10 text-accent" : "text-muted hover:bg-paper hover:text-ink"
                            }`}
                          >
                            <Icon size={17} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-accent" : "text-label group-hover:text-ink"} />
                            <span className="flex-1">{item.name}</span>
                            {badgeCount > 0 && (
                              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-bold text-white">{badgeCount}</span>
                            )}
                            {isActive && badgeCount === 0 && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                          </Link>
                        );
                      })}
                  </div>
                ))}
                <div className="border-t border-line" />
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={17} strokeWidth={2} className="text-red-400" />
                  Déconnexion
                </button>
              </nav>
            </div>

            <div className="flex items-center gap-2.5 px-2 text-[12px] font-medium text-label">
              <ShieldCheck size={14} />
              Session admin sécurisée
            </div>
          </div>
        </aside>
        <main className="w-full flex-1">{children}</main>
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
