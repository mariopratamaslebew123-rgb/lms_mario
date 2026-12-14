import mongoose, { Document, Schema } from "mongoose";

export interface INilai extends Document {
  name: string;
  nim: string;
  subject: string;
  className: string;
  assessment: number;
  task: number;
  final: number;
  status: "Lulus" | "Remedial";
  guruId?: mongoose.Types.ObjectId;
}

const NilaiSchema = new Schema<INilai>({
  name: { type: String, required: true, trim: true },
  nim: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  assessment: { type: Number, default: 0 },
  task: { type: Number, default: 0 },
  final: { type: Number, default: 0 },
  status: { type: String, enum: ["Lulus", "Remedial"], default: "Remedial" },
  guruId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.models.Nilai || mongoose.model<INilai>("Nilai", NilaiSchema);
