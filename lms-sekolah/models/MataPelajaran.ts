import mongoose, { Document, Schema } from "mongoose";

export interface IMataPelajaran extends Document {
  code: string;
  name: string;
  teacherName: string;
  className: string;
  academicYear: string;
  curriculum: "Merdeka" | "K13";
  status: "Aktif" | "Draft";
}

const MataPelajaranSchema = new Schema<IMataPelajaran>({
  code: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  teacherName: { type: String, default: "-", trim: true },
  className: { type: String, default: "Semua Kelas", trim: true },
  academicYear: { type: String, default: "2026/2027", trim: true },
  curriculum: { type: String, enum: ["Merdeka", "K13"], default: "Merdeka" },
  status: { type: String, enum: ["Aktif", "Draft"], default: "Draft" },
}, { timestamps: true });

export default mongoose.models.MataPelajaran ||
  mongoose.model<IMataPelajaran>("MataPelajaran", MataPelajaranSchema);
