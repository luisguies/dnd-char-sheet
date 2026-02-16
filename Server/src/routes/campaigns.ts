import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/jwt';
import { requireDm } from '../middleware/requireDm';
import { Campaign } from '../models/Campaign';
import { CampaignMember } from '../models/CampaignMember';
import { Character } from '../models/Character';
import { AuthLocals } from '../auth/jwt';

const router = Router();
router.use(requireAuth);

const createCampaignSchema = z.object({
  name: z.string().min(1).max(200),
});

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

router.post('/', async (req, res) => {
  const parse = createCampaignSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: 'Invalid body', details: parse.error.flatten() });
    return;
  }
  const user = (res.locals as AuthLocals).user;
  const inviteCode = generateInviteCode();
  const campaign = await Campaign.create({
    name: parse.data.name,
    dmUserId: user._id,
    inviteCode,
  });
  await CampaignMember.create({
    campaignId: campaign._id,
    userId: user._id,
    role: 'dm',
  });
  res.status(201).json(campaign);
});

const joinCampaignSchema = z.object({
  inviteCode: z.string().length(8),
});

router.post('/join', async (req, res) => {
  const parse = joinCampaignSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: 'Invalid body', details: parse.error.flatten() });
    return;
  }
  const user = (res.locals as AuthLocals).user;
  const campaign = await Campaign.findOne({ inviteCode: parse.data.inviteCode });
  if (!campaign) {
    res.status(404).json({ error: 'Campaign not found' });
    return;
  }
  const existing = await CampaignMember.findOne({
    campaignId: campaign._id,
    userId: user._id,
  });
  if (existing) {
    res.status(200).json(campaign);
    return;
  }
  await CampaignMember.create({
    campaignId: campaign._id,
    userId: user._id,
    role: 'player',
  });
  res.status(200).json(campaign);
});

router.get('/', async (req, res) => {
  const user = (res.locals as AuthLocals).user;
  const memberships = await CampaignMember.find({ userId: user._id }).populate(
    'campaignId'
  );
  const campaigns = memberships.map((m) => m.campaignId);
  res.json(campaigns);
});

router.get('/:campaignId/characters', async (req, res) => {
  const user = (res.locals as AuthLocals).user;
  const { campaignId } = req.params;
  const member = await CampaignMember.findOne({
    campaignId,
    userId: user._id,
  });
  if (!member) {
    res.status(403).json({ error: 'Not a member of this campaign' });
    return;
  }
  const characters = await Character.find({ campaignId }).lean();
  res.json(characters);
});

export const campaignsRouter = router;
