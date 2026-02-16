import { Server as SocketIOServer } from 'socket.io';
import { verifyToken } from '../auth/jwt';
import { User } from '../models/User';
import { CampaignMember } from '../models/CampaignMember';

export function setupRealtime(io: SocketIOServer): void {
  io.use(async (socket, next) => {
    const token =
      (socket.handshake.auth as { token?: string })?.token ??
      (socket.handshake.headers.authorization?.startsWith('Bearer ')
        ? socket.handshake.headers.authorization.slice(7)
        : null);
    if (!token) {
      next(new Error('Unauthorized'));
      return;
    }
    const payload = verifyToken(token);
    if (!payload || payload.type !== 'access') {
      next(new Error('Invalid or expired token'));
      return;
    }
    const user = await User.findById(payload.userId);
    if (!user) {
      next(new Error('User not found'));
      return;
    }
    (socket.data as { userId: string }).userId = user._id.toString();
    next();
  });

  io.on('connection', (socket) => {
    socket.on('campaign:join', async (payload: { campaignId?: string }) => {
      const campaignId = payload?.campaignId;
      const userId = (socket.data as { userId?: string }).userId;
      if (!campaignId || !userId) {
        return;
      }
      const member = await CampaignMember.findOne({
        campaignId,
        userId,
      });
      if (!member) {
        return;
      }
      const room = `campaign:${campaignId}`;
      await socket.join(room);
    });
  });
}
