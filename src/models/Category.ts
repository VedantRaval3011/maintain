import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  displayName: string;
  parentCategoryId?: mongoose.Types.ObjectId;
  keywords: string[];
  active: boolean;
}

const CategorySchema: Schema = new Schema({
  name: { type: String, required: true },
  displayName: { type: String, required: true },
  parentCategoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  keywords: [{ type: String }],
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);
