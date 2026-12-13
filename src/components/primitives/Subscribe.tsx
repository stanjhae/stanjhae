'use client';

import { useState } from 'react';
import { subscribe } from '@/app/actions/subscribe';

const messages = {
  invalid: 'Check your email address and try again.',
  unavailable: 'I couldn’t save your address. Please try again later.',
  saved: 'You’re on the list. Thanks for following along.',
  pending: 'Subscribing…',
  idle: '',
};

export function Subscribe({ contact }: { contact: string }) {
  const [state, setState] = useState<keyof typeof messages>('idle');
  const pending = state === 'pending';

  return (
    <form
      method="post"
      aria-label="Email updates"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        setState('pending');
        try {
          setState(await subscribe({ email: data.get('email'), website: data.get('website') }));
        } catch {
          setState('unavailable');
        }
      }}
    >
      {state !== 'saved' && (
        <div className="signup">
          <input
            aria-label="Email address"
            type="email"
            required
            maxLength={254}
            placeholder="Your email address"
            autoComplete="email"
            name="email"
            readOnly={pending}
            aria-invalid={state === 'invalid'}
            onChange={() => setState('idle')}
          />
          <input hidden tabIndex={-1} autoComplete="off" name="website" aria-label="Leave empty" />
          <button type="submit" className="join" disabled={pending}>
            Subscribe
          </button>
        </div>
      )}
      <output className="signup-feedback">{messages[state]}</output>
      <p>
        I’ll only use your address for these notes.{' '}
        <a href={'mailto:' + contact + '?subject=Unsubscribe%20from%20stanjhae'}>
          Email me to unsubscribe.
        </a>
      </p>
    </form>
  );
}
