import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkflowRule extends Document {
  categoryId: mongoose.Types.ObjectId;
  requiresSubCategory: boolean;
  requiresLocation: boolean;
  requiresAgency: boolean;
  additionalFields: Array<{
    name: string;
    type: 'TEXT' | 'NUMBER' | 'SELECT' | 'DATE';
    options?: string[]; // For SELECT
    required: boolean;
  }>;
}

const WorkflowRuleSchema: Schema = new Schema({
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, unique: true },
  requiresSubCategory: { type: Boolean, default: false },
  requiresLocation: { type: Boolean, default: true },
  requiresAgency: { type: Boolean, default: false },
  additionalFields: [{
    name: { type: String, required: true },
    type: { type: String, enum: ['TEXT', 'NUMBER', 'SELECT', 'DATE'], required: true },
    options: [{ type: String }],
    required: { type: Boolean, default: false },
  }],
}, { timestamps: true });

export default mongoose.models.WorkflowRule || mongoose.model<IWorkflowRule>('WorkflowRule', WorkflowRuleSchema);
