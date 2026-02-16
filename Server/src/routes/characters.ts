import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/jwt';
import { AuthLocals } from '../auth/jwt';
import { CampaignMember } from '../models/CampaignMember';
import { Character } from '../models/Character';
import {
  characterSheetSchema,
  characterSheetPatchSchema,
} from '../schemas/characterSheet';

const router = Router();
router.use(requireAuth);

router.post('/', async (req, res) => {
  const parse = z
    .object({ campaignId: z.string(), sheet: characterSheetSchema.optional() })
    .safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: 'Invalid body', details: parse.error.flatten() });
    return;
  }
  const user = (res.locals as AuthLocals).user;
  const { campaignId, sheet } = parse.data;
  const member = await CampaignMember.findOne({
    campaignId,
    userId: user._id,
  });
  if (!member) {
    res.status(403).json({ error: 'Not a member of this campaign' });
    return;
  }
  const character = await Character.create({
    campaignId,
    ownerUserId: user._id,
    sheet: sheet ?? {},
  });
  res.status(201).json(character);
});

router.get('/:id', async (req, res) => {
  const user = (res.locals as AuthLocals).user;
  const character = await Character.findById(req.params.id).lean();
  if (!character) {
    res.status(404).json({ error: 'Character not found' });
    return;
  }
  const member = await CampaignMember.findOne({
    campaignId: character.campaignId,
    userId: user._id,
  });
  if (!member) {
    res.status(403).json({ error: 'Not allowed to view this character' });
    return;
  }
  res.json(character);
});

router.patch('/:id', async (req, res) => {
  const parse = characterSheetPatchSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: 'Invalid body', details: parse.error.flatten() });
    return;
  }
  const user = (res.locals as AuthLocals).user;
  const character = await Character.findById(req.params.id);
  if (!character) {
    res.status(404).json({ error: 'Character not found' });
    return;
  }
  const member = await CampaignMember.findOne({
    campaignId: character.campaignId,
    userId: user._id,
  });
  if (!member) {
    res.status(403).json({ error: 'Not allowed to edit this character' });
    return;
  }
  const patch = parse.data;
  const currentSheet = (character.sheet as Record<string, unknown>) ?? {};
  const merged = { ...currentSheet, ...patch };
  const validated = characterSheetSchema.parse(merged);
  character.sheet = validated;
  await character.save();
  const io = (req.app.get as (k: string) => unknown)('io');
  if (io && typeof (io as { to: (r: string) => { emit: (e: string, p: unknown) => void } }).to === 'function') {
    (io as { to: (r: string) => { emit: (e: string, p: unknown) => void } })
      .to(`campaign:${character.campaignId}`)
      .emit('characterUpdated', {
        characterId: character._id.toString(),
        patch,
        updatedAt: character.updatedAt.toISOString(),
        updatedByUserId: user._id.toString(),
      });
  }
  res.json(character);
});

export const charactersRouter = router;
