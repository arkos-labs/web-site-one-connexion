"use client";
/**
 * components/ChatWidgetLazy.tsx
 * Charge l'assistant (bulle de chat) après l'affichage de la page, pour alléger
 * le JavaScript de départ sur téléphone. Le comportement du chat ne change pas.
 */
import dynamic from "next/dynamic";

const ChatWidget = dynamic(() => import("@/components/ChatWidget"), { ssr: false });

export default function ChatWidgetLazy() {
  return <ChatWidget />;
}
