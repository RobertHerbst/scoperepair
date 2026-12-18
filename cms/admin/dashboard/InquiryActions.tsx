'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

/* "In progress" / "Done" right from the dashboard row. Disabled in the demo. */
export function InquiryActions({ id, demo, labels }: { id: string | number; demo: boolean; labels: { progress: string; done: string } }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const set = async (status: 'progress' | 'done') => {
    if (demo || busy) return;
    setBusy(true);
    try {
      await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally { setBusy(false); }
  };
  return (
    <div className="sr-dash__row-actions">
      <button type="button" className="sr-btn sr-btn--outline" disabled={demo || busy} onClick={() => set('progress')}>{labels.progress}</button>
      <button type="button" className="sr-btn sr-btn--ghost" disabled={demo || busy} onClick={() => set('done')}>{labels.done}</button>
    </div>
  );
}
