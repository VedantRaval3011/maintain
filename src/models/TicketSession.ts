import mongoose, { Schema, Document } from 'mongoose';

export interface ITicketSession extends Document {
  userId: string;
  channelId: string;
  threadTs?: string; // If in a thread
  messageTs: string; // The TS of the Wizard message to update
  categoryId?: string;
  subCategoryId?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  locationId?: string;
  agencyId?: string;
  description: string; // Original message
  additionalData?: Record<string, any>;
}

const TicketSessionSchema: Schema = new Schema({
  userId: { type: String, required: true },
  channelId: { type: String, required: true },
  threadTs: { type: String },
  messageTs: { type: String, required: true },
  categoryId: { type: String },
  subCategoryId: { type: String },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'] },
  locationId: { type: String },
  agencyId: { type: String },
  description: { type: String, required: true },
  additionalData: { type: Map, of: Schema.Types.Mixed },
}, { timestamps: true });

// Ensure one active session per user per channel (or just latest)
TicketSessionSchema.index({ userId: 1, channelId: 1 }, { unique: false }); 

export default mongoose.models.TicketSession || mongoose.model<ITicketSession>('TicketSession', TicketSessionSchema);
