import mongoose, { Document, Schema } from "mongoose";

export interface IMateri extends Document {
  title: string;
  subject: string;
  className: string;
  status: "Published" | "Draft";
  type: string;
  size: string;
  kind: string;
  guruId?: mongoose.Types.ObjectId;
}

const MateriSchema = new Schema<IMateri>({
  title: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  status: { type: String, enum: ["Published", "Draft"], default: "Draft" },
  type: { type: String, default: "PDF" },
  size: { type: String, default: "0 MB" },
  kind: { type: String, default: "pdf" },
  guruId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.models.Materi || mongoose.model<IMateri>("Materi", MateriSchema);
