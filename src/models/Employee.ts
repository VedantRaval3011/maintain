import mongoose, { Schema, Document } from 'mongoose';

export interface IEmployee extends Document {
  name: string;
  email: string;
  slackUserId: string;
  role: 'ADMIN' | 'SUPPORT' | 'USER';
}

const EmployeeSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  slackUserId: { type: String, required: true, unique: true },
  role: { type: String, enum: ['ADMIN', 'SUPPORT', 'USER'], default: 'USER' },
}, { timestamps: true });

export default mongoose.models.Employee || mongoose.model<IEmployee>('Employee', EmployeeSchema);
