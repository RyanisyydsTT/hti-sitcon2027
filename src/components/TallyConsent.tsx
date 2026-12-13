'use client';
import { useState } from 'react';
import { useApp } from './Providers';
import { Icon } from './Icon';
import { S } from '@/lib/strings';
import { STATS_URL } from '@/lib/site';
import { loadResult, saveResult } from '@/lib/storage';

/** Opt-in anonymous tally for booth mode. Sends only the 4-letter code. Hidden when no stats server is configured. */
export function TallyConsent({ code }: { code: string }) {
  const { t } = useApp();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'fail'>(() => (loadResult()?.counted ? 'done' : 'idle'));
  if (!STATS_URL) return null;
  const send = async () => {
    setState('busy');
    try {
      const r = await fetch(STATS_URL + '/hit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) });
      if (!r.ok) throw new Error(String(r.status));
      const saved = loadResult();
      if (saved) saveResult({ ...saved, counted: true });
      setState('done');
    } catch { setState('fail'); }
  };
  return (
    <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[var(--sunken)]"><Icon glyph="analytics" size={28} /></span>
      <div className="flex-1">
        <h2 className="font-bold">{t(S.tallyTitle)}</h2>
        <p className="text-sm text-[var(--soft)]">{t(S.tallyBody)}</p>
        {state === 'fail' && <p className="mt-1 text-sm text-red" role="status">{t(S.tallyFail)}</p>}
      </div>
      {state === 'done' ? (
        <p className="flex items-center gap-1 font-bold text-green" role="status"><Icon glyph="checkmark" size={24} />{t(S.tallyThanks)}</p>
      ) : (
        <button type="button" onClick={send} disabled={state === 'busy'} className="btn btn-dark text-sm">{t(S.tallyYes)}</button>
      )}
    </section>
  );
}
