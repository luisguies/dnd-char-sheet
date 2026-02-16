import { Router } from 'express';
import { SrdSpell } from '../models/SrdSpell';

const router = Router();

router.get('/spells', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search : '';
  const levelParam = req.query.level;
  const level =
    levelParam !== undefined
      ? parseInt(String(levelParam), 10)
      : undefined;
  const filter: Record<string, unknown> = {};
  if (search.trim()) {
    filter.name = { $regex: search.trim(), $options: 'i' };
  }
  if (level !== undefined && Number.isInteger(level) && level >= 0) {
    filter.level = level;
  }
  const spells = await SrdSpell.find(filter)
    .limit(100)
    .lean();
  res.json(spells);
});

export const srdRouter = router;
