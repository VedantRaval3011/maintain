import mongoose, { Schema, Document } from 'mongoose';

export interface ILocation extends Document {
  name: string;
  parentLocationId?: mongoose.Types.ObjectId;
  active: boolean;
}

const LocationSchema: Schema = new Schema({
  name: { type: String, required: true },
  parentLocationId: { type: Schema.Types.ObjectId, ref: 'Location', default: null },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Location || mongoose.model<ILocation>('Location', LocationSchema);
