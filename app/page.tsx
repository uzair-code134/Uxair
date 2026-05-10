'use client';

import { useMemo, useState } from 'react';

type ConsentState = {
  location: boolean;
  screen: boolean;
};

type AuditResponse = {
  ok?: boolean;
  error?: string;
};

function normalizePhone(input: string): string {
  return input.replace(/[^\d+]/g, '').trim();
}

function isValidPhone(input: string): boolean {
  return /^\+?[1-9]\d{7,14}$/.test(input);
}

export default function HomePage() {
  const [invitePhone, setInvitePhone] = useState('');
  const [consent, setConsent] = useState<ConsentState>({ location: true, screen: false });
  const [status, setStatus] = useState('Idle');
  const [busy, setBusy] = useState(false);

  const normalizedInvite = useMemo(() => normalizePhone(invitePhone), [invitePhone]);

  async function log(action: string, meta: Record<string, unknown> = {}) {
    const response = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, meta })
    });

    const payload = (await response.json()) as AuditResponse;
    if (!response.ok || payload.error) {
      throw new Error(payload.error ?? 'Failed to write audit event');
    }
  }

  async function withBusy(task: () => Promise<void>) {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unexpected error');
    } finally {
      setBusy(false);
    }
  }

  function sendInvite() {
    return withBusy(async () => {
      if (!isValidPhone(normalizedInvite)) {
        setStatus('Enter a valid phone number in E.164 style, e.g. +15551234567');
        return;
      }

      await log('invite_sent', { invitePhone: normalizedInvite });
      setStatus(`Invite sent to ${normalizedInvite}`);
      setInvitePhone('');
    });
  }

  function saveConsent() {
    return withBusy(async () => {
      await log('consent_updated', consent);
      setStatus('Consent preferences saved');
    });
  }

  function requestScreenShare() {
    return withBusy(async () => {
      if (!consent.screen) {
        setStatus('Screen share disabled by user consent');
        return;
      }

      await log('screen_share_requested');
      setStatus('Screen share request sent. Host must tap Start Sharing.');
    });
  }

  function triggerSOS() {
    return withBusy(async () => {
      await log('sos_triggered');
      setStatus('SOS broadcast sent to trusted contacts.');
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl p-6">
      <h1 className="text-3xl font-bold">Safety Connect MVP</h1>
      <p className="mt-2 text-slate-300">Consent-based safety sharing for web and mobile.</p>

      <section className="mt-8 rounded-xl bg-slate-900 p-4">
        <h2 className="text-xl font-semibold">Invite trusted contact</h2>
        <div className="mt-3 flex gap-2">
          <input
            className="w-full rounded bg-slate-800 px-3 py-2"
            aria-label="Trusted contact phone number"
            inputMode="tel"
            placeholder="+1 555 123 4567"
            value={invitePhone}
            onChange={(e) => setInvitePhone(e.target.value)}
          />
          <button
            className="rounded bg-indigo-600 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
            onClick={sendInvite}
            disabled={busy}
          >
            Invite
          </button>
        </div>
      </section>

      <section className="mt-6 rounded-xl bg-slate-900 p-4">
        <h2 className="text-xl font-semibold">Consent settings</h2>
        <label className="mt-3 flex items-center gap-2">
          <input
            type="checkbox"
            checked={consent.location}
            onChange={(e) => setConsent((p) => ({ ...p, location: e.target.checked }))}
            disabled={busy}
          />
          Share live location
        </label>
        <label className="mt-2 flex items-center gap-2">
          <input
            type="checkbox"
            checked={consent.screen}
            onChange={(e) => setConsent((p) => ({ ...p, screen: e.target.checked }))}
            disabled={busy}
          />
          Allow screen share requests (manual host start required)
        </label>
        <button
          className="mt-3 rounded bg-emerald-600 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          onClick={saveConsent}
          disabled={busy}
        >
          Save consent
        </button>
      </section>

      <section className="mt-6 flex flex-wrap gap-2">
        <button
          className="rounded bg-amber-600 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          onClick={requestScreenShare}
          disabled={busy}
        >
          Request Screen Share
        </button>
        <button
          className="rounded bg-rose-600 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          onClick={triggerSOS}
          disabled={busy}
        >
          Trigger SOS
        </button>
      </section>

      <p className="mt-6 rounded bg-slate-800 p-3 text-sm" role="status" aria-live="polite">
        Status: {busy ? 'Working… ' : ''}
        {status}
      </p>
    </main>
  );
}
