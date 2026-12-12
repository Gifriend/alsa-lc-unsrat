"use client";

import { Loader2 } from "lucide-react";

interface ActionLoadingOverlayProps {
  isLoading: boolean;
  message?: string;
}

export function ActionLoadingOverlay({
  isLoading,
  message = "Memproses...",
}: ActionLoadingOverlayProps) {
  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
    >
      <div className="bg-white rounded-2xl px-6 py-5 shadow-xl border border-slate-100 flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#163967]" />
        <p className="text-xs font-semibold text-[#163967]">{message}</p>
      </div>
    </div>
  );
}
