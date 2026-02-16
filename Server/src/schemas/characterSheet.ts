import { z } from 'zod';

const abilityScoresSchema = z.object({
  str: z.number().int().min(1).max(30).default(10),
  dex: z.number().int().min(1).max(30).default(10),
  con: z.number().int().min(1).max(30).default(10),
  int: z.number().int().min(1).max(30).default(10),
  wis: z.number().int().min(1).max(30).default(10),
  cha: z.number().int().min(1).max(30).default(10),
});

const savingThrowsSchema = z.object({
  str: z.boolean().default(false),
  dex: z.boolean().default(false),
  con: z.boolean().default(false),
  int: z.boolean().default(false),
  wis: z.boolean().default(false),
  cha: z.boolean().default(false),
});

const skillsSchema = z.record(z.string(), z.boolean()).default({});

const deathSavesSchema = z.object({
  successes: z.number().int().min(0).max(3).default(0),
  failures: z.number().int().min(0).max(3).default(0),
});

const spellSlotsSchema = z.object({
  level1: z.number().int().min(0).default(0),
  level2: z.number().int().min(0).default(0),
  level3: z.number().int().min(0).default(0),
  level4: z.number().int().min(0).default(0),
  level5: z.number().int().min(0).default(0),
  level6: z.number().int().min(0).default(0),
  level7: z.number().int().min(0).default(0),
  level8: z.number().int().min(0).default(0),
  level9: z.number().int().min(0).default(0),
});

const spellSlotsUsedSchema = z.object({
  level1: z.number().int().min(0).default(0),
  level2: z.number().int().min(0).default(0),
  level3: z.number().int().min(0).default(0),
  level4: z.number().int().min(0).default(0),
  level5: z.number().int().min(0).default(0),
  level6: z.number().int().min(0).default(0),
  level7: z.number().int().min(0).default(0),
  level8: z.number().int().min(0).default(0),
  level9: z.number().int().min(0).default(0),
});

export const characterSheetSchema = z.object({
  name: z.string().default(''),
  class: z.string().default(''),
  level: z.number().int().min(1).max(20).default(1),
  background: z.string().default(''),
  race: z.string().default(''),
  alignment: z.string().default(''),
  playerName: z.string().default(''),
  experience: z.number().int().min(0).default(0),

  abilityScores: abilityScoresSchema.default({}),
  savingThrowProficiency: savingThrowsSchema.default({}),
  skillProficiency: skillsSchema.default({}),

  armorClass: z.number().int().min(0).default(10),
  initiative: z.number().int().default(0),
  speed: z.number().int().min(0).default(30),
  hitPointMax: z.number().int().min(0).default(0),
  hitPointCurrent: z.number().int().min(0).default(0),
  tempHitPoints: z.number().int().min(0).default(0),
  hitDice: z.string().default(''),
  deathSaves: deathSavesSchema.default({}),

  spellcastingAbility: z.enum(['str', 'dex', 'con', 'int', 'wis', 'cha']).optional(),
  spellSlots: spellSlotsSchema.default({}),
  spellSlotsUsed: spellSlotsUsedSchema.default({}),
  spellsKnown: z.array(z.string()).default([]),
  spellsPrepared: z.array(z.string()).default([]),

  currency: z.object({
    cp: z.number().int().min(0).default(0),
    sp: z.number().int().min(0).default(0),
    ep: z.number().int().min(0).default(0),
    gp: z.number().int().min(0).default(0),
    pp: z.number().int().min(0).default(0),
  }).default({}),
  inventory: z.array(z.string()).default([]),

  notes: z.string().default(''),
});

export type CharacterSheet = z.infer<typeof characterSheetSchema>;

export const characterSheetPatchSchema = characterSheetSchema.partial().strict();
export type CharacterSheetPatch = z.infer<typeof characterSheetPatchSchema>;
