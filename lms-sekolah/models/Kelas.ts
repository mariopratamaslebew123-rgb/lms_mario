import mongoose, {
  Schema,
  Document,
} from "mongoose";

export interface IKelas extends Document {
  namaKelas: string;

  tingkat: "X" | "XI" | "XII";

  waliKelas?: mongoose.Types.ObjectId;
  waliKelasName?: string;
  jurusan?: mongoose.Types.ObjectId;

  siswa: mongoose.Types.ObjectId[];

  tahunAkademik: string;
}

const KelasSchema = new Schema<IKelas>(
  {
    namaKelas: {
      type: String,
      required: true,
      trim: true,
    },

    tingkat: {
      type: String,
      enum: ["X", "XI", "XII"],
      required: true,
    },

    waliKelas: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    waliKelasName: {
      type: String,
      trim: true,
      default: "",
    },

    siswa: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    tahunAkademik: {
      type: String,
      required: true,
      trim: true,
    },
    jurusan: {
  type: Schema.Types.ObjectId,
  ref: "Jurusan",
  required: false,
},
  },
  {
    timestamps: true,
  }
);

const Kelas =
  mongoose.models.Kelas ||
  mongoose.model<IKelas>(
    "Kelas",
    KelasSchema
  );

export default Kelas;