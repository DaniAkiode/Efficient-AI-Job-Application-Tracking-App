"use client";

import { useEffect, useRef } from "react";
import button from "@/components/button.module.css";
import styles from "./board.module.css";

/** Asks before a rejection, because its email can't be taken back. */
export function RejectDialog({
  name,
  onConfirm,
  onCancel,
}: {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Pressing Enter by accident shouldn't send the email.
    cancel.current?.focus();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="reject-title"
      aria-describedby="reject-details"
      // The Escape key. The dialog is closed by removing it.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="reject-title">Reject {name}?</h2>
      <p id="reject-details">
        We&apos;ll email {name} to say their application isn&apos;t going any
        further. You can&apos;t unsend it.
      </p>
      <div className={button.group}>
        <button type="button" className={button.danger} onClick={onConfirm}>
          Reject and send email
        </button>
        <button
          ref={cancel}
          type="button"
          className={button.secondary}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </dialog>
  );
}
