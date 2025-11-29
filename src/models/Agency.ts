import mongoose, { Schema, Document } from 'mongoose';

export interface IAgency extends Document {
  name: string;
  active: boolean;
}

const AgencySchema: Schema = new Schema({
  name: { type: String, required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Agency || mongoose.model<IAgency>('Agency', AgencySchema);
