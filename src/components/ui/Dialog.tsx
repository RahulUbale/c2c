"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Accessible modal built on the native <dialog> element. */
export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-navy-100 bg-white p-6 shadow-xl backdrop:bg-navy-950/40"
    >
      <h2 id="dialog-title" className="text-lg font-semibold text-navy-900">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </dialog>
  );
}
