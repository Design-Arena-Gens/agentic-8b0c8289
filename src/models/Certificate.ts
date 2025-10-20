import mongoose, { Document, Schema } from 'mongoose';

export interface ICertificate extends Document {
  studentName: string;
  dateOfBirth: string;
  course: string;
  issuerId: Schema.Types.ObjectId;
  issueDate: Date;
  certificateHash: string;
}

const CertificateSchema: Schema = new Schema({
  studentName: { type: String, required: true },
  dateOfBirth: { type: String, required: true },
  course: { type: String, required: true },
  issuerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  issueDate: { type: Date, default: Date.now },
  certificateHash: { type: String, required: true, unique: true },
});

export default mongoose.models.Certificate || mongoose.model<ICertificate>('Certificate', CertificateSchema);
