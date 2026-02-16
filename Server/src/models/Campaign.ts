import mongoose, { Document, Schema } from 'mongoose';

export interface ICampaign {
  name: string;
  dmUserId: mongoose.Types.ObjectId;
  inviteCode: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICampaignDoc extends ICampaign, Document {}

const campaignSchema = new Schema<ICampaignDoc>(
  {
    name: { type: String, required: true },
    dmUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    inviteCode: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export const Campaign = mongoose.model<ICampaignDoc>('Campaign', campaignSchema);
