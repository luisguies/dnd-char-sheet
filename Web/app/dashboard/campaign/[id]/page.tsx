'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  apiCampaignCharacters,
  apiCharacterGet,
} from '@/lib/api-client';
import type { Character } from '@/lib/api-types';
import { getAccessToken } from '@/lib/auth';
import {
  joinCampaignRoom,
  onCharacterUpdated,
} from '@/lib/socket';

export default function CampaignPage() {
  const params = useParams();
  const campaignId = params.id as string;
  const token = getAccessToken();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCharacters = useCallback(() => {
    if (!token || !campaignId) return;
    apiCampaignCharacters(token, campaignId)
      .then(setCharacters)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token, campaignId]);

  useEffect(() => {
    if (!token || !campaignId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchCharacters();
    joinCampaignRoom(campaignId, token);
    const unsub = onCharacterUpdated(
      (payload) => {
        if (payload.characterId) {
          setCharacters((prev) =>
            prev.some((c) => c._id === payload.characterId)
              ? prev.map((c) =>
                  c._id === payload.characterId
                    ? { ...c, sheet: { ...c.sheet, ...payload.patch } as typeof c.sheet, updatedAt: payload.updatedAt }
                    : c
                )
              : prev
          );
          apiCharacterGet(token, payload.characterId).then((full) => {
            setCharacters((prev) =>
              prev.map((c) => (c._id === full._id ? full : c))
            );
          }).catch(() => {});
        }
      },
      token
    );
    return () => {
      unsub();
    };
  }, [token, campaignId, fetchCharacters]);

  if (!token) {
    return (
      <main style={{ padding: '2rem' }}>
        <p><Link href="/login">Log in</Link></p>
      </main>
    );
  }

  if (loading) return <main style={{ padding: '2rem' }}>Loading...</main>;
  if (error) return <main style={{ padding: '2rem' }}>Error: {error}</main>;

  return (
    <main style={{ padding: '2rem' }}>
      <p><Link href="/dashboard">← Campaigns</Link></p>
      <h1>Campaign characters</h1>
      <ul style={{ marginTop: '1rem', listStyle: 'none' }}>
        {characters.map((c) => (
          <li key={c._id} style={{ marginBottom: 12 }}>
            <Link href={`/dashboard/character/${c._id}`}>
              {c.sheet?.name || 'Unnamed'} (Level {c.sheet?.level ?? 1} {c.sheet?.class || ''})
            </Link>
            <span style={{ marginLeft: 8, color: '#666' }}>
              HP {c.sheet?.hitPointCurrent ?? '?'}/{c.sheet?.hitPointMax ?? '?'}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
