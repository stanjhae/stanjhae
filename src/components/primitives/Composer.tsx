'use client';
import { useState } from 'react';
import { transmit } from '@/app/actions/transmission';
import type { TransmissionReceipt } from '@/components/comms/schema';

export function Composer() {
  const [receipt, setReceipt] = useState<TransmissionReceipt>();
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState(false);
  async function prepare({ currentTarget }: React.FormEvent<HTMLFormElement>) {
    const payload = Object.fromEntries(new FormData(currentTarget));
    setBusy(true);
    fail(false);
    try {
      setReceipt(await transmit({ payload }));
    } catch {
      fail(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="composer">
      <summary>Draft a message</summary>
      <form
        method="post"
        onSubmit={(e) => {
          e.preventDefault();
          void prepare(e);
        }}
        onChange={() => setReceipt(undefined)}
      >
        <p>
          The site checks your draft on the server without saving it. You send it from your email
          app.
        </p>
        <fieldset disabled={busy}>
          <label>
            Name
            <input name="callsign" autoComplete="name" required minLength={2} maxLength={80} />
          </label>
          <label>
            Your email
            <input name="channel" autoComplete="email" type="email" required maxLength={160} />
          </label>
          <label>
            Message
            <textarea name="message" rows={5} minLength={20} maxLength={2000} required />
          </label>
          <button className="action">{busy ? 'Checking…' : 'Prepare email'}</button>
        </fieldset>
        <div aria-live="polite">
          {error && 'Couldn’t check the draft. Use the email address above.'}
          {receipt &&
            Object.values(receipt.fieldErrors).map((message) => <p key={message}>{message}</p>)}
          {receipt?.mailtoHref && (
            <a href={receipt.mailtoHref} className="action">
              Open draft in email app ↗
            </a>
          )}
        </div>
      </form>
    </details>
  );
}
