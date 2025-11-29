import mongoose, { Schema, Document } from 'mongoose';

export interface ITicket extends Document {
  ticketId: string; // TCK-001
  description: string;
  categoryId: mongoose.Types.ObjectId;
  subCategoryId?: mongoose.Types.ObjectId;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  locationId?: mongoose.Types.ObjectId;
  agencyId?: mongoose.Types.ObjectId;
  additionalData?: Record<string, any>;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  createdBySlackId: string;
  assignedToSlackId?: string;
  slackThreadTs: string;
  slackChannelId: string;
}

const TicketSchema: Schema = new Schema({
  ticketId: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  subCategoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
  locationId: { type: Schema.Types.ObjectId, ref: 'Location' },
  agencyId: { type: Schema.Types.ObjectId, ref: 'Agency' },
  additionalData: { type: Map, of: Schema.Types.Mixed },
  status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'COMPLETED'], default: 'OPEN' },
  createdBySlackId: { type: String, required: true },
  assignedToSlackId: { type: String },
  slackThreadTs: { type: String },
  slackChannelId: { type: String },
}, { timestamps: true });

export default mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema);
