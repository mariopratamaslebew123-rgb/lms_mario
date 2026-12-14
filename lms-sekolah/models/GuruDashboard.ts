
import { Schema, models, model } from "mongoose";

const GuruDashboardSchema = new Schema(
  {
    guruId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    namaGuru: {
      type: String,
      default: "Guru",
    },

    totalKelas: {
      type: Number,
      default: 0,
    },

    totalSiswa: {
      type: Number,
      default: 0,
    },

    materiAktif: {
      type: Number,
      default: 0,
    },

    assessmentAktif: {
      type: Number,
      default: 0,
    },

    rataRataNilai: {
      type: Number,
      default: 0,
    },

    performance: [
      {
        kelas: String,
        nilai: Number,
      },
    ],

    deadlines: [
      {
        judul: String,
        waktu: Date,
        jenis: {
          type: String,
          default: "Tugas",
        },
      },
    ],

    submissions: [
      {
        nama: String,
        tugas: String,
        status: {
          type: String,
          enum: ["Submitted", "Late", "Pending"],
          default: "Pending",
        },
        submittedAt: Date,
      },
    ],

    activities: [
      {
        judul: String,
        deskripsi: String,
        waktu: {
          type: Date,
          default: Date.now,
        },
        jenis: {
          type: String,
          default: "file",
        },
      },
    ],
  },
  {
    timestamps: true,
    collection: "guru_dashboards",
  }
);

const GuruDashboard =
  models.GuruDashboard ||
  model("GuruDashboard", GuruDashboardSchema);

export default GuruDashboard;
