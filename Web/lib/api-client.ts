import type {
  Campaign,
  Character,
  CreateCampaignBody,
  JoinCampaignBody,
  CreateCharacterBody,
  CharacterSheetPatch,
  SrdSpell,
} from './api-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const BASE = `${API_URL}/api`;

function headers(token?: string): HeadersInit {
  const h: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) (h as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  return h;
}

export async function apiCampaignsList(token: string): Promise<Campaign[]> {
  const r = await fetch(`${BASE}/campaigns`, { headers: headers(token) });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiCampaignsCreate(
  token: string,
  body: CreateCampaignBody
): Promise<Campaign> {
  const r = await fetch(`${BASE}/campaigns`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiCampaignsJoin(
  token: string,
  body: JoinCampaignBody
): Promise<Campaign> {
  const r = await fetch(`${BASE}/campaigns/join`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiCampaignCharacters(
  token: string,
  campaignId: string
): Promise<Character[]> {
  const r = await fetch(`${BASE}/campaigns/${campaignId}/characters`, {
    headers: headers(token),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiCharacterGet(
  token: string,
  id: string
): Promise<Character> {
  const r = await fetch(`${BASE}/characters/${id}`, {
    headers: headers(token),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiCharacterCreate(
  token: string,
  body: CreateCharacterBody
): Promise<Character> {
  const r = await fetch(`${BASE}/characters`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiCharacterPatch(
  token: string,
  id: string,
  patch: CharacterSheetPatch
): Promise<Character> {
  const r = await fetch(`${BASE}/characters/${id}`, {
    method: 'PATCH',
    headers: headers(token),
    body: JSON.stringify(patch),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function apiSrdSpells(params?: {
  search?: string;
  level?: number;
}): Promise<SrdSpell[]> {
  const url = new URL(`${BASE}/srd/spells`);
  if (params?.search) url.searchParams.set('search', params.search);
  if (params?.level !== undefined) url.searchParams.set('level', String(params.level));
  const r = await fetch(url.toString());
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
