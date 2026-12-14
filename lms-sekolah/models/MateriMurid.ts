import mongoose, { Document, Schema } from "mongoose";

export interface IMateriMurid extends Document {
  studentId: mongoose.Types.ObjectId;
  materialId: mongoose.Types.ObjectId;
  status: "Belum Dipelajari" | "Sedang Dipelajari" | "Selesai";
  note: string;
}

const MateriMuridSchema = new Schema<IMateriMurid>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    materialId: { type: Schema.Types.ObjectId, ref: "Materi", required: true },
    status: {
      type: String,
      enum: ["Belum Dipelajari", "Sedang Dipelajari", "Selesai"],
      default: "Belum Dipelajari",
    },
    note: { type: String, default: "", trim: true, maxlength: 5000 },
  },
  { timestamps: true }
);

MateriMuridSchema.index({ studentId: 1, materialId: 1 }, { unique: true });

export default mongoose.models.MateriMurid ||
  mongoose.model<IMateriMurid>("MateriMurid", MateriMuridSchema);
