import mongoose, { Document, Schema } from "mongoose";

export interface IPengumpulanTugas extends Document {
  taskId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  content: string;
}

const PengumpulanTugasSchema = new Schema<IPengumpulanTugas>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: "Tugas", required: true },
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true, maxlength: 10000 },
  },
  { timestamps: true }
);

PengumpulanTugasSchema.index({ taskId: 1, studentId: 1 }, { unique: true });

export default mongoose.models.PengumpulanTugas ||
  mongoose.model<IPengumpulanTugas>("PengumpulanTugas", PengumpulanTugasSchema);
