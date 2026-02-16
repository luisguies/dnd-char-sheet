'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiCampaignsList, apiCampaignsCreate } from '@/lib/api-client';
import type { Campaign } from '@/lib/api-types';
import { getAccessToken } from '@/lib/auth';

export default function DashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const token = getAccessToken();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError('Not signed in');
      return;
    }
    apiCampaignsList(token)
      .then(setCampaigns)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleCreate = async () => {
    if (!token || !newName.trim()) return;
    setCreating(true);
    try {
      const c = await apiCampaignsCreate(token, { name: newName.trim() });
      setCampaigns((prev) => [...prev, c]);
      setNewName('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCreating(false);
    }
  };

  if (!token) {
    return (
      <main style={{ padding: '2rem' }}>
        <h1>Campaigns</h1>
        <p><Link href="/login">Log in with Discord</Link> to see your campaigns.</p>
      </main>
    );
  }

  if (loading) return <main style={{ padding: '2rem' }}>Loading...</main>;
  if (error) return <main style={{ padding: '2rem' }}>Error: {error}</main>;

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Campaigns</h1>
      <div style={{ marginTop: '1rem', display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Campaign name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          style={{ padding: 8 }}
        />
        <button onClick={handleCreate} disabled={creating}>
          {creating ? 'Creating…' : 'Create campaign'}
        </button>
      </div>
      <ul style={{ marginTop: '1.5rem', listStyle: 'none' }}>
        {campaigns.map((c) => (
          <li key={c._id} style={{ marginBottom: 8 }}>
            <Link href={`/dashboard/campaign/${c._id}`}>
              {c.name}
            </Link>
            <span style={{ marginLeft: 8, color: '#666' }}>Code: {c.inviteCode}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
