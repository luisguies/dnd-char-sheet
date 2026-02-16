import * as fs from 'fs';
import * as path from 'path';
import { SrdSpell } from '../models/SrdSpell';

const DATA_DIR = path.join(__dirname, '..', '..', 'data', 'srd');

export async function seedSpellsFromFile(): Promise<number> {
  const filePath = path.join(DATA_DIR, 'spells.json');
  if (!fs.existsSync(filePath)) {
    console.warn('No spells.json found at', filePath);
    return 0;
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const spells = JSON.parse(raw) as Array<{
    slug: string;
    name: string;
    level: number;
    school?: string;
    castingTime?: string;
    range?: string;
    components?: string;
    duration?: string;
    description?: string;
    classes?: string;
    document?: string;
  }>;
  let count = 0;
  for (const s of spells) {
    await SrdSpell.findOneAndUpdate(
      { slug: s.slug },
      {
        slug: s.slug,
        name: s.name,
        level: s.level,
        school: s.school ?? '',
        castingTime: s.castingTime ?? '',
        range: s.range ?? '',
        components: s.components ?? '',
        duration: s.duration ?? '',
        description: s.description ?? '',
        classes: s.classes,
        document: s.document,
      },
      { upsert: true, new: true }
    );
    count++;
  }
  return count;
}
