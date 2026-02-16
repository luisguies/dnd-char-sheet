import mongoose, { Document, Schema } from 'mongoose';

export interface ISrdSpell {
  slug: string;
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  components: string;
  duration: string;
  description: string;
  classes?: string;
  document?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISrdSpellDoc extends ISrdSpell, Document {}

const srdSpellSchema = new Schema<ISrdSpellDoc>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    level: { type: Number, required: true },
    school: { type: String, default: '' },
    castingTime: { type: String, default: '' },
    range: { type: String, default: '' },
    components: { type: String, default: '' },
    duration: { type: String, default: '' },
    description: { type: String, default: '' },
    classes: { type: String },
    document: { type: String },
  },
  { timestamps: true }
);

srdSpellSchema.index({ level: 1 });
srdSpellSchema.index({ name: 1 });

export const SrdSpell = mongoose.model<ISrdSpellDoc>('SrdSpell', srdSpellSchema);
