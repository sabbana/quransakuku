"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "./Button";

export type DialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  closeLabel?: string;
  children: ReactNode;
};

export function Dialog({
  open,
  title,
  onClose,
  closeLabel = "Tutup",
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const headingId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="qs-dialog"
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        openerRef.current?.focus();
        openerRef.current = null;
      }}
    >
      <div className="qs-dialog-head">
        <h2 id={headingId}>{title}</h2>
        <Button variant="secondary" onClick={onClose}>
          {closeLabel}
        </Button>
      </div>
      {children}
    </dialog>
  );
}
