import { Request, Response, NextFunction } from 'express';
import { AuthLocals } from '../auth/jwt';
import { CampaignMember } from '../models/CampaignMember';

/**
 * Require that the authenticated user is the DM of the given campaign.
 * Use after requireAuth.
 */
export async function requireDm(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = (res.locals as AuthLocals).user;
  const campaignId =
    (res.locals as { campaignId?: string }).campaignId ??
    req.params?.campaignId ??
    (req.body as { campaignId?: string })?.campaignId;
  if (!campaignId) {
    res.status(400).json({ error: 'campaignId required' });
    return;
  }
  const member = await CampaignMember.findOne({
    campaignId,
    userId: user._id,
    role: 'dm',
  });
  if (!member) {
    res.status(403).json({ error: 'Not the DM of this campaign' });
    return;
  }
  next();
}
