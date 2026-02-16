'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiCharacterGet } from '@/lib/api-client';
import type { Character } from '@/lib/api-types';
import { getAccessToken } from '@/lib/auth';
import { onCharacterUpdated } from '@/lib/socket';

export default function CharacterDetailPage() {
  const params = useParams();
  const characterId = params.id as string;
  const token = getAccessToken();
  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !characterId) {
      setLoading(false);
      return;
    }
    apiCharacterGet(token, characterId)
      .then(setCharacter)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token, characterId]);

  useEffect(() => {
    if (!token) return () => {};
    const unsub = onCharacterUpdated((payload) => {
      if (payload.characterId === characterId) {
        setCharacter((prev) =>
          prev
            ? {
                ...prev,
                sheet: { ...prev.sheet, ...payload.patch } as Character['sheet'],
                updatedAt: payload.updatedAt,
              }
            : prev
        );
        apiCharacterGet(token, characterId).then(setCharacter).catch(() => {});
      }
    }, token);
    return unsub;
  }, [characterId, token]);

  if (!token) {
    return (
      <main style={{ padding: '2rem' }}>
        <p><Link href="/login">Log in</Link></p>
      </main>
    );
  }

  if (loading) return <main style={{ padding: '2rem' }}>Loading...</main>;
  if (error || !character) return <main style={{ padding: '2rem' }}>Error: {error || 'Not found'}</main>;

  const s = character.sheet;

  return (
    <main style={{ padding: '2rem', maxWidth: 800 }}>
      <p><Link href={`/dashboard/campaign/${character.campaignId}`}>← Campaign</Link></p>
      <h1>{s?.name || 'Unnamed character'}</h1>
      <p>{s?.class || ''} Level {s?.level ?? 1}</p>
      <section style={{ marginTop: '1.5rem' }}>
        <h2>Combat</h2>
        <p>AC: {s?.armorClass ?? 10} · Initiative: {s?.initiative ?? 0} · Speed: {s?.speed ?? 30}</p>
        <p>
          HP: {s?.hitPointCurrent ?? 0} / {s?.hitPointMax ?? 0}
          {s?.tempHitPoints ? ` (+${s.tempHitPoints} temp)` : ''}
        </p>
        <p>Hit Dice: {s?.hitDice || '—'}</p>
      </section>
      <section style={{ marginTop: '1rem' }}>
        <h2>Spellcasting</h2>
        <p>Spell slots: {JSON.stringify(s?.spellSlots ?? {})}</p>
        <p>Used: {JSON.stringify(s?.spellSlotsUsed ?? {})}</p>
      </section>
      {s?.notes ? (
        <section style={{ marginTop: '1rem' }}>
          <h2>Notes</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{s.notes}</pre>
        </section>
      ) : null}
    </main>
  );
}
