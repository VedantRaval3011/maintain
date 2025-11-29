import mongoose, { Schema, Document } from 'mongoose';

export interface IInstallation extends Document {
  teamId: string;
  enterpriseId?: string;
  userId?: string;
  conversationId?: string;
  isEnterpriseInstall: boolean;
  appId?: string;
  authVersion?: string;
  bot?: {
    scopes: string[];
    token: string;
    userId: string;
    id: string;
    refreshToken?: string;
    expiresAt?: number;
  };
  user?: {
    token?: string;
    scopes?: string[];
    id: string;
    refreshToken?: string;
    expiresAt?: number;
  };
  incomingWebhook?: {
    url: string;
    channel: string;
    configurationUrl: string;
    channelId: string;
  };
  tokenType?: string;
  installedAt: Date;
}

const InstallationSchema: Schema = new Schema({
  teamId: { type: String, required: true },
  enterpriseId: { type: String },
  userId: { type: String }, // Installer's user ID
  conversationId: { type: String },
  isEnterpriseInstall: { type: Boolean, default: false },
  appId: { type: String },
  authVersion: { type: String },
  bot: {
    scopes: [{ type: String }],
    token: { type: String }, // Access Token
    userId: { type: String }, // Bot User ID
    id: { type: String }, // Bot ID
    refreshToken: { type: String },
    expiresAt: { type: Number }, // Timestamp
  },
  user: {
    token: { type: String },
    scopes: [{ type: String }],
    id: { type: String },
    refreshToken: { type: String },
    expiresAt: { type: Number },
  },
  incomingWebhook: {
    url: { type: String },
    channel: { type: String },
    configurationUrl: { type: String },
    channelId: { type: String },
  },
  tokenType: { type: String },
  installedAt: { type: Date, default: Date.now },
}, { timestamps: true });

// Index for fast lookups by teamId (and enterpriseId if applicable)
InstallationSchema.index({ teamId: 1, 'bot.userId': 1 }); // Lookup by team
InstallationSchema.index({ teamId: 1, userId: 1 }); // Lookup by user (if needed)

export default mongoose.models.Installation || mongoose.model<IInstallation>('Installation', InstallationSchema);
