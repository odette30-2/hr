"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

// Flat modal: solid dark overlay (no blur — blur violates flat design principles).
// Modal panel is pure white, no shadow, no decorative borders.
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Solid overlay — no blur */}
      <div
        className="absolute inset-0 bg-gray-900/80"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative z-10 w-full max-w-lg rounded-lg bg-white p-6"
      >
        <div className="flex items-center justify-between">
          <h2
            id="modal-title"
            className="text-xl font-bold tracking-tight text-gray-900"
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-2 text-gray-400 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
