"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { ADMIN_NAV_ITEMS, ADMIN_NAV_SECTIONS, type AdminNavItem } from "@/lib/admin-nav";
import { createClient } from "@/lib/supabase/client";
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
    <div className="flex min-h-[calc(100vh-60px)] w-full bg-[#F6F4F0] [background-image:radial-gradient(rgba(14,15,16,0.07)_1px,transparent_1px)] [background-size:16px_16px]">
      <aside className="sticky top-[60px] hidden h-[calc(100vh-60px)] w-[190px] shrink-0 flex-col justify-between overflow-y-auto border-r border-line bg-white lg:flex">
        <nav className="flex flex-col gap-5 px-3 py-5">
          {ADMIN_NAV_SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-0.5">
              <div className="px-2.5 pb-1.5 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-label uppercase">{section.title}</div>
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
                      className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold transition-all ${
                        isActive ? "bg-accent/10 text-accent" : "text-muted hover:bg-paper hover:text-ink"
                      }`}
                    >
                      <Icon size={15} strokeWidth={isActive ? 2.4 : 2} className={isActive ? "text-accent" : "text-label group-hover:text-ink"} />
                      <span className="flex-1 truncate">{item.name}</span>
                      {badgeCount > 0 && (
                        <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-accent px-1 text-[9.5px] font-bold text-white">{badgeCount}</span>
                      )}
                      {isActive && badgeCount === 0 && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                    </Link>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-2 border-t border-line px-3 py-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={15} strokeWidth={2} />
            Déconnexion
          </button>
          <div className="flex items-center gap-2 px-2.5 text-[11px] font-medium text-label">
            <ShieldCheck size={12} />
            Session admin sécurisée
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
