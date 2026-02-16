import mongoose, { Document, Schema } from 'mongoose';

export interface ICampaignMember {
  campaignId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: 'dm' | 'player';
  createdAt: Date;
  updatedAt: Date;
}

export interface ICampaignMemberDoc extends ICampaignMember, Document {}

const campaignMemberSchema = new Schema<ICampaignMemberDoc>(
  {
    campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true, enum: ['dm', 'player'] },
  },
  { timestamps: true }
);

campaignMemberSchema.index(
  { campaignId: 1, userId: 1 },
  { unique: true }
);

export const CampaignMember = mongoose.model<ICampaignMemberDoc>(
  'CampaignMember',
  campaignMemberSchema
);
