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
    <section className="flex flex-col gap-5 rounded-[12px] bg-[var(--sunken)] p-6 sm:flex-row sm:items-center sm:p-8">
      <Icon glyph="analytics" size={56} className="-ml-1.5" />
      <div className="flex-1">
        <h2 className="heavy text-xl">{t(S.tallyTitle)}</h2>
        <p className="mt-1 text-soft">{t(S.tallyBody)}</p>
        {state === 'fail' && <p className="mt-2 font-bold text-red" role="status">{t(S.tallyFail)}</p>}
      </div>
      {state === 'done' ? (
        <p className="heavy flex items-center gap-1 text-lg" role="status"><Icon glyph="checkmark" size={30} />{t(S.tallyThanks)}</p>
      ) : (
        <button type="button" onClick={send} disabled={state === 'busy'} className="btn btn-dark">{t(S.tallyYes)}</button>
      )}
    </section>
  );
}
