import mongoose, { Document, Schema } from 'mongoose';
import type { CharacterSheet } from '../schemas/characterSheet';

export interface ICharacter {
  campaignId: mongoose.Types.ObjectId;
  ownerUserId: mongoose.Types.ObjectId;
  sheet: CharacterSheet;
  updatedAt: Date;
  createdAt: Date;
}

export interface ICharacterDoc extends ICharacter, Document {}

const characterSheetSchema = new Schema(
  {},
  { strict: false, _id: false }
);

const characterSchema = new Schema<ICharacterDoc>(
  {
    campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
    ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sheet: { type: characterSheetSchema, default: () => ({}) },
  },
  { timestamps: true }
);

characterSchema.index({ campaignId: 1 });
characterSchema.index({ ownerUserId: 1 });

export const Character = mongoose.model<ICharacterDoc>(
  'Character',
  characterSchema
);
