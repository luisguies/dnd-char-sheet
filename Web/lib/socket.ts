import { io, Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

let socket: Socket | null = null;

export type CharacterUpdatedPayload = {
  characterId: string;
  patch: Record<string, unknown>;
  updatedAt: string;
  updatedByUserId: string;
};

export function getSocket(token?: string): Socket {
  if (socket?.connected) return socket;
  socket = io(API_URL, {
    auth: token ? { token } : undefined,
    transports: ['websocket', 'polling'],
  });
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function joinCampaignRoom(campaignId: string, token: string): void {
  const s = getSocket(token);
  s.emit('campaign:join', { campaignId });
}

export function onCharacterUpdated(
  callback: (payload: CharacterUpdatedPayload) => void,
  token?: string
): () => void {
  const s = token ? getSocket(token) : getSocket();
  s.on('characterUpdated', callback);
  return () => s.off('characterUpdated', callback);
}
