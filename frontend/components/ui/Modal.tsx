"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { useApp } from "../providers/AppProvider";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Tailwind max-width class for the dialog panel. */
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidthClass = "max-w-lg",
}: ModalProps) {
  const { lang } = useApp();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#061420]/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal-panel sky-glass-card relative w-full ${maxWidthClass} rounded-3xl p-6 text-white`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-headline text-headline-md text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === "ur" ? "ڈائیلاگ بند کریں" : "Close dialog"}
            className="sky-pill inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
