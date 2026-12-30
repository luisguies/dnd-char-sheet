import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { signAccessToken, signRefreshToken } from './jwt';
import { config } from '../config';
import {
  issueMobileCode,
  mobileCallbackUrl,
  parseMobileLogin,
  redeemMobileCode,
  signMobileState,
  verifyMobileState,
} from './mobile';

const router = Router();

const DISCORD_API = 'https://discord.com/api';

function getRedirectUri(): string {
  return `${config.appBaseUrl}/auth/discord/callback`;
}

/**
 * Start Discord OAuth2: redirect user to Discord.
 */
router.get('/discord/start', (req: Request, res: Response) => {
  if (!config.discord.clientId) {
    res.status(503).json({ error: 'Discord OAuth not configured' });
    return;
  }
  const params = new URLSearchParams({
    client_id: config.discord.clientId,
    redirect_uri: getRedirectUri(),
    response_type: 'code',
    scope: 'identify',
  });
  if (req.query.client === 'mobile') {
    const mobile = parseMobileLogin(req.query);
    if (!mobile) {
      res.status(400).json({ error: 'Invalid mobile login request' });
      return;
    }
    params.set('state', signMobileState(mobile));
    params.set('prompt', 'consent');
  }
  res.redirect(`${DISCORD_API}/oauth2/authorize?${params.toString()}`);
});

/**
 * Discord OAuth2 callback: exchange code for token, fetch user, create/update User, issue JWTs.
 */
router.get('/discord/callback', async (req: Request, res: Response) => {
  const { code, state } = req.query;
  const mobile = verifyMobileState(state);
  if (state !== undefined && !mobile) {
    res.status(400).send('This login attempt expired. Go back to the app and try again.');
    return;
  }
  const fail = (error: string) =>
    res.redirect(
      mobile ? mobileCallbackUrl(mobile, { error }) : `${config.webOrigin}/login?error=${error}`
    );

  if (!code || typeof code !== 'string') {
    fail('missing_code');
    return;
  }
  if (!config.discord.clientId || !config.discord.clientSecret) {
    fail('server_config');
    return;
  }

  const body = new URLSearchParams({
    client_id: config.discord.clientId,
    client_secret: config.discord.clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: getRedirectUri(),
  });

  const tokenRes = await fetch(`${DISCORD_API}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!tokenRes.ok) {
    fail('token_exchange');
    return;
  }
  const tokenData = (await tokenRes.json()) as { access_token: string };
  const accessToken = tokenData.access_token;

  const userRes = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) {
    fail('user_fetch');
    return;
  }
  const discordUser = (await userRes.json()) as {
    id: string;
    username: string;
    avatar: string | null;
  };
  const avatarUrl = discordUser.avatar
    ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
    : undefined;

  let user = await User.findOne({
    oauthProvider: 'discord',
    providerUserId: discordUser.id,
  });
  if (!user) {
    user = await User.create({
      oauthProvider: 'discord',
      providerUserId: discordUser.id,
      displayName: discordUser.username,
      avatarUrl,
    });
  } else {
    user.displayName = discordUser.username;
    user.avatarUrl = avatarUrl;
    await user.save();
  }

  if (mobile) {
    const mobileCode = issueMobileCode(user._id.toString(), mobile.challenge);
    res.redirect(mobileCallbackUrl(mobile, { code: mobileCode }));
    return;
  }

  const jwtAccess = signAccessToken(user._id.toString());
  const jwtRefresh = signRefreshToken(user._id.toString());

  // Redirect to web app with tokens in hash (client can store in memory/localStorage)
  const hash = new URLSearchParams({
    accessToken: jwtAccess,
    refreshToken: jwtRefresh,
  }).toString();
  res.redirect(`${config.webOrigin}/auth/callback#${hash}`);
});

/**
 * Exchange a one-time mobile login code for tokens (body: { code, codeVerifier }).
 */
router.post('/mobile/exchange', (req: Request, res: Response) => {
  const { code, codeVerifier } = req.body ?? {};
  const userId = redeemMobileCode(code, codeVerifier);
  if (!userId) {
    res.status(400).json({ error: 'Invalid or expired login code' });
    return;
  }
  res.json({
    accessToken: signAccessToken(userId),
    refreshToken: signRefreshToken(userId),
  });
});

/**
 * Exchange refresh token for new access token (body: { refreshToken }).
 */
router.post('/refresh', async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken || typeof refreshToken !== 'string') {
    res.status(400).json({ error: 'refreshToken required' });
    return;
  }
  const { verifyToken } = await import('./jwt');
  const payload = verifyToken(refreshToken);
  if (!payload || payload.type !== 'refresh') {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
    return;
  }
  const user = await User.findById(payload.userId);
  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return;
  }
  const newAccess = signAccessToken(user._id.toString());
  res.json({ accessToken: newAccess });
});

export const authRouter = router;
