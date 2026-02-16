/**
 * Optional: fetch SRD spells from Open5e API and upsert into DB.
 * Filter by document__slug=5esrd for SRD-only. Cache by API version.
 */
const OPEN5E_SPELLS = 'https://api.open5e.com/spells/';
const SRD_DOCUMENT = '5esrd';
const CACHE_VERSION = 'open5e-v1';

export interface Open5eSpellResult {
  slug: string;
  name: string;
  level: string;
  school?: string;
  casting_time?: string;
  range?: string;
  components?: string;
  duration?: string;
  desc?: string | string[];
  dnd_class?: string;
  document__slug?: string;
}

export async function fetchOpen5eSpells(page = 1): Promise<{
  results: Open5eSpellResult[];
  next: string | null;
}> {
  const url = new URL(OPEN5E_SPELLS);
  url.searchParams.set('document__slug', SRD_DOCUMENT);
  url.searchParams.set('limit', '100');
  url.searchParams.set('page', String(page));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Open5e API error: ${res.status}`);
  const data = (await res.json()) as { results: Open5eSpellResult[]; next: string | null };
  return data;
}

export async function enrichSpellsFromOpen5e(
  upsert: (spell: {
    slug: string;
    name: string;
    level: number;
    school: string;
    castingTime: string;
    range: string;
    components: string;
    duration: string;
    description: string;
    classes?: string;
    document?: string;
  }) => Promise<void>
): Promise<number> {
  let total = 0;
  let page = 1;
  let hasMore = true;
  while (hasMore) {
    const { results, next } = await fetchOpen5eSpells(page);
    for (const r of results) {
      const level = typeof r.level === 'string' ? parseInt(r.level, 10) || 0 : Number(r.level);
      await upsert({
        slug: r.slug,
        name: r.name,
        level: Number.isFinite(level) ? level : 0,
        school: r.school ?? '',
        castingTime: r.casting_time ?? '',
        range: r.range ?? '',
        components: r.components ?? '',
        duration: r.duration ?? '',
        description: Array.isArray(r.desc) ? r.desc.join('\n') : (r.desc ?? ''),
        classes: r.dnd_class,
        document: r.document__slug,
      });
      total++;
    }
    hasMore = next != null;
    page++;
  }
  return total;
}

export { CACHE_VERSION };
