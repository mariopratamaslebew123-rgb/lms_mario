import mongoose, { Document, Schema } from "mongoose";

export interface ITugas extends Document {
  title: string;
  subject: string;
  className: string;
  deadline: string;
  description: string;
  progress: string;
  status: "Aktif" | "Selesai";
  guruId?: mongoose.Types.ObjectId;
}

const TugasSchema = new Schema<ITugas>({
  title: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  deadline: { type: String, default: "" },
  description: { type: String, default: "" },
  progress: { type: String, default: "0/0" },
  status: { type: String, enum: ["Aktif", "Selesai"], default: "Aktif" },
  guruId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.models.Tugas || mongoose.model<ITugas>("Tugas", TugasSchema);
