"use client";

import { useId, useLayoutEffect, useRef } from "react";
import button from "@/components/button.module.css";
import { Pass } from "@/components/pass";
import { stages, type Stage } from "@/lib/pipeline";
import styles from "./board.module.css";

/** Asks before every move, in case it's a mistake, and says if it sends an email. */
export function MoveDialog({
  name,
  from,
  to,
  sendsEmail,
  onConfirm,
  onCancel,
}: {
  name: string;
  from: Stage;
  to: Stage;
  sendsEmail: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const rejecting = to === "rejected";

  // A layout effect closes the dialog before it's removed from the page, so the
  // browser can put focus back where it was.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Pressing Enter by accident shouldn't move anyone.
    cancel.current?.focus();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-details`}
      // The Escape key. The dialog is closed by removing it.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <Pass>
        <h2 id={`${id}-title`}>
          {rejecting ? `Reject ${name}?` : `Move ${name} to ${stages[to]}?`}
        </h2>
        <p id={`${id}-details`}>
          They&apos;re in {stages[from]} now.{" "}
          {!sendsEmail
            ? "We won't email them about this."
            : rejecting
              ? "We'll email them to say their application isn't going any further. You can't unsend it."
              : "We'll email them about this. You can't unsend it."}
        </p>
        <div className={button.group}>
          <button
            type="button"
            className={rejecting ? button.danger : button.primary}
            onClick={onConfirm}
          >
            {rejecting ? "Reject" : "Move"}
            {sendsEmail ? " and send email" : " candidate"}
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
      </Pass>
    </dialog>
  );
}
