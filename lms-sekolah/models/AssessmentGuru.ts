import mongoose, { Document, Schema } from "mongoose";

export interface IAssessmentGuru extends Document {
  title: string;
  detail: string;
  subject: string;
  className: string;
  schedule: string;
  participant: string;
  status: "Aktif" | "Koreksi" | "Terjadwal" | "Draft";
  guruId?: mongoose.Types.ObjectId;
}

const AssessmentGuruSchema = new Schema<IAssessmentGuru>({
  title: { type: String, required: true, trim: true },
  detail: { type: String, default: "" },
  subject: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  schedule: { type: String, default: "Belum dijadwalkan" },
  participant: { type: String, default: "-" },
  status: { type: String, enum: ["Aktif", "Koreksi", "Terjadwal", "Draft"], default: "Draft" },
  guruId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.models.AssessmentGuru || mongoose.model<IAssessmentGuru>("AssessmentGuru", AssessmentGuruSchema);
