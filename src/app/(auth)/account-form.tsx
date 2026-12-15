"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef } from "react";
import button from "@/components/button.module.css";
import { Field } from "@/components/field";
import form from "@/components/form.module.css";
import {
  maxLengths,
  minPasswordLength,
  type AccountField,
  type AccountFormState,
} from "@/lib/account";
import styles from "./auth.module.css";

type Props = {
  action: (
    previous: AccountFormState,
    form: FormData,
  ) => Promise<AccountFormState>;
  fields: { name: AccountField; label: string; hint?: string }[];
  /** Whether the password is a new one, which has rules, or one to log in with. */
  newPassword?: boolean;
  submitLabel: string;
  pendingLabel: string;
};

const inputs = {
  company: { type: "text", autoComplete: "organization" },
  email: { type: "email", autoComplete: "email" },
  password: { type: "password", autoComplete: "current-password" },
};

export function AccountForm(props: Props) {
  // A fresh form each time the page is opened. See the vacancy form.
  const { bfcacheId } = useRouter();
  return <Form key={bfcacheId} {...props} />;
}

function Form({
  action,
  fields,
  newPassword,
  submitLabel,
  pendingLabel,
}: Props) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });

  if (state.done) {
    return <Done>{state.done}</Done>;
  }

  return (
    <form
      className={form.form}
      action={formAction}
      onSubmit={(event) => {
        // Submitting this way keeps what was typed if there are mistakes to fix.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      {state.message && (
        <p role="alert" className={form.summary}>
          {state.message}
        </p>
      )}

      {fields.map(({ name, label, hint }) => (
        <Field key={name} label={label} hint={hint} error={state.errors[name]}>
          {(field) => (
            <input
              {...field}
              {...inputs[name]}
              name={name}
              required
              maxLength={maxLengths[name]}
              {...(name === "password" &&
                newPassword && {
                  autoComplete: "new-password",
                  minLength: minPasswordLength,
                })}
            />
          )}
        </Field>
      ))}

      <div>
        <button className={button.primary} disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

/** Takes the form's place, and its focus, so screen readers read it out. */
function Done({ children }: { children: string }) {
  const message = useRef<HTMLParagraphElement>(null);
  useEffect(() => message.current?.focus(), []);

  return (
    <p ref={message} tabIndex={-1} className={styles.done}>
      {children}
    </p>
  );
}
