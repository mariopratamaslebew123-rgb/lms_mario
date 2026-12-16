
import mongoose, { Schema, Document } from "mongoose";

export interface IJurusan extends Document {
  namaJurusan: string;
  kodeJurusan: string;
  deskripsi?: string;
}

const JurusanSchema = new Schema<IJurusan>(
  {
    namaJurusan: {
      type: String,
      required: true,
      trim: true,
    },

    kodeJurusan: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    deskripsi: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Jurusan =
  mongoose.models.Jurusan ||
  mongoose.model<IJurusan>("Jurusan", JurusanSchema);

export default Jurusan;
