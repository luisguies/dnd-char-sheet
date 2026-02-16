import mongoose, { Document, Schema } from 'mongoose';

export interface IUser {
  oauthProvider: 'discord';
  providerUserId: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDoc extends IUser, Document {}

const userSchema = new Schema<IUserDoc>(
  {
    oauthProvider: { type: String, required: true, enum: ['discord'] },
    providerUserId: { type: String, required: true },
    displayName: { type: String, required: true },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

userSchema.index({ oauthProvider: 1, providerUserId: 1 }, { unique: true });

export const User = mongoose.model<IUserDoc>('User', userSchema);
