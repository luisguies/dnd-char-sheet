/**
 * SRD seed script. Run with: npm run seed
 * Seeds from local data/srd and optionally enriches from Open5e (SRD only).
 */
import { connectDb, disconnectDb } from '../db';
import { seedSpellsFromFile } from '../srd/seed';
import { SrdSpell } from '../models/SrdSpell';

const ENRICH_FROM_OPEN5E = process.env.ENRICH_SRD === '1';

async function main(): Promise<void> {
  await connectDb();
  const fileCount = await seedSpellsFromFile();
  console.log(`Seeded ${fileCount} spells from local data.`);
  if (ENRICH_FROM_OPEN5E) {
    const { enrichSpellsFromOpen5e } = await import('../srd/enrich');
    const enrichCount = await enrichSpellsFromOpen5e(async (spell) => {
      await SrdSpell.findOneAndUpdate(
        { slug: spell.slug },
        spell,
        { upsert: true, new: true }
      );
    });
    console.log(`Enriched ${enrichCount} spells from Open5e (SRD).`);
  }
  await disconnectDb();
}

main().catch(console.error).finally(() => process.exit(0));
