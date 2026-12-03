/**
 * lib/admin-nav.ts
 * Source unique des entrées de navigation du dashboard admin.
 */
import { LayoutDashboard, Truck, Calendar, Users, Wallet, MessageSquare, Target, BarChart3, BadgeCheck, type LucideIcon } from "lucide-react";

export type AdminNavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  hasDot?: boolean;
  badge?: string;
};

/** Sections du menu latéral admin (indices dans ADMIN_NAV_ITEMS). */
export const ADMIN_NAV_SECTIONS: { label: string; hrefs: string[] }[] = [
  { label: "Opérations", hrefs: ["/admin", "/admin/dispatch", "/admin/courses", "/admin/navettes", "/admin/chat"] },
  { label: "Flotte & clients", hrefs: ["/admin/chauffeurs", "/admin/clients"] },
  { label: "Finance & croissance", hrefs: ["/admin/chiffre-affaires", "/admin/rapprochement", "/admin/prospection", "/admin/trafic"] },
];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { name: "Vue d'ensemble", href: "/admin", icon: LayoutDashboard },
  { name: "Courses & dispatch", href: "/admin/dispatch", icon: Truck },
  { name: "Courses", href: "/admin/courses", icon: Truck },
  { name: "Navettes récurrentes", href: "/admin/navettes", icon: Calendar },
  { name: "Messagerie", href: "/admin/chat", icon: MessageSquare },
  { name: "Chauffeurs", href: "/admin/chauffeurs", icon: Users },
  { name: "Clients", href: "/admin/clients", icon: Users },
  { name: "Chiffre d'affaires", href: "/admin/chiffre-affaires", icon: Wallet },
  { name: "Rapprochement Stripe", href: "/admin/rapprochement", icon: BadgeCheck },
  { name: "Prospection", href: "/admin/prospection", icon: Target },
  { name: "Trafic du site", href: "/admin/trafic", icon: BarChart3 },
];
