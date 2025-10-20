import mongoose, { Document, Schema } from 'mongoose';

export interface ITemplate extends Document {
  name: string;
  data: Buffer;
}

const TemplateSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  data: { type: Buffer, required: true },
});

export default mongoose.models.Template || mongoose.model<ITemplate>('Template', TemplateSchema);
