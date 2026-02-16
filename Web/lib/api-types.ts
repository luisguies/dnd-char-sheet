/**
 * API types aligned with Server OpenAPI / Zod schemas.
 */

export interface Campaign {
  _id: string;
  name: string;
  inviteCode: string;
  dmUserId?: string;
}

export interface CharacterSheet {
  name: string;
  class: string;
  level: number;
  background?: string;
  race?: string;
  alignment?: string;
  playerName?: string;
  experience?: number;
  abilityScores?: Record<string, number>;
  savingThrowProficiency?: Record<string, boolean>;
  skillProficiency?: Record<string, boolean>;
  armorClass?: number;
  initiative?: number;
  speed?: number;
  hitPointMax?: number;
  hitPointCurrent?: number;
  tempHitPoints?: number;
  hitDice?: string;
  deathSaves?: { successes: number; failures: number };
  spellcastingAbility?: string;
  spellSlots?: Record<string, number>;
  spellSlotsUsed?: Record<string, number>;
  spellsKnown?: string[];
  spellsPrepared?: string[];
  currency?: { cp?: number; sp?: number; ep?: number; gp?: number; pp?: number };
  inventory?: string[];
  notes?: string;
}

export type CharacterSheetPatch = Partial<CharacterSheet>;

export interface Character {
  _id: string;
  campaignId: string;
  ownerUserId: string;
  sheet: CharacterSheet;
  updatedAt: string;
  createdAt: string;
}

export interface CreateCampaignBody {
  name: string;
}

export interface JoinCampaignBody {
  inviteCode: string;
}

export interface CreateCharacterBody {
  campaignId: string;
  sheet?: CharacterSheet;
}

export interface SrdSpell {
  _id: string;
  slug: string;
  name: string;
  level: number;
  school?: string;
  castingTime?: string;
  range?: string;
  components?: string;
  duration?: string;
  description?: string;
}
