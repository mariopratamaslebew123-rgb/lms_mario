import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import User from "@/models/User";
import Kelas from "@/models/Kelas";
import Jurusan from "@/models/Jurusan";
import MataPelajaran from "@/models/MataPelajaran";
import Materi from "@/models/Materi";
import AssessmentGuru from "@/models/AssessmentGuru";
import Nilai from "@/models/Nilai";
import Tugas from "@/models/Tugas";
import PengumpulanTugas from "@/models/PengumpulanTugas";
import MateriMurid from "@/models/MateriMurid";

type TimestampRow = {
  _id: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

type UserRow = TimestampRow & { name?: string; role?: string };
type KelasRow = TimestampRow & { namaKelas?: string };
type JurusanRow = TimestampRow & { namaJurusan?: string; kodeJurusan?: string };
type MataPelajaranRow = TimestampRow & { name?: string; code?: string };
type MateriRow = TimestampRow & { title?: string };
type AssessmentRow = TimestampRow & { title?: string };
type NilaiRow = TimestampRow & { name?: string; subject?: string };
type TugasRow = TimestampRow & { title?: string };
type PengumpulanRow = TimestampRow & { studentId?: mongoose.Types.ObjectId };
type MateriMuridRow = TimestampRow & { studentId?: mongoose.Types.ObjectId; status?: string };

type ReportRow = {
  id: string;
  nama: string;
  peran: "Admin" | "Guru" | "Siswa" | "Kurikulum" | "Kepala Sekolah";
  aktivitas: string;
  waktu: string;
  status: "Sukses" | "Gagal";
};

function timestamp(row: TimestampRow) {
  return (row.createdAt || row.updatedAt || row._id.getTimestamp()).toISOString();
}

function roleLabel(role?: string): ReportRow["peran"] {
  if (role === "GURU") return "Guru";
  if (role === "MURID") return "Siswa";
  if (role === "WAKAKURI") return "Kurikulum";
  if (role === "KEPSEK") return "Kepala Sekolah";
  return "Admin";
}

export async function GET() {
  try {
    await connectDB();

    const [
      users,
      kelas,
      jurusan,
      mataPelajaran,
      materi,
      assessment,
      nilai,
      tugas,
      pengumpulan,
      materiMurid,
    ] = await Promise.all([
      User.find().select("_id name role createdAt updatedAt").lean() as unknown as Promise<UserRow[]>,
      Kelas.find().select("_id namaKelas createdAt updatedAt").lean() as unknown as Promise<KelasRow[]>,
      Jurusan.find().select("_id namaJurusan kodeJurusan createdAt updatedAt").lean() as unknown as Promise<JurusanRow[]>,
      MataPelajaran.find().select("_id name code createdAt updatedAt").lean() as unknown as Promise<MataPelajaranRow[]>,
      Materi.find().select("_id title createdAt updatedAt").lean() as unknown as Promise<MateriRow[]>,
      AssessmentGuru.find().select("_id title createdAt updatedAt").lean() as unknown as Promise<AssessmentRow[]>,
      Nilai.find().select("_id name subject createdAt updatedAt").lean() as unknown as Promise<NilaiRow[]>,
      Tugas.find().select("_id title createdAt updatedAt").lean() as unknown as Promise<TugasRow[]>,
      PengumpulanTugas.find().select("_id studentId createdAt updatedAt").lean() as unknown as Promise<PengumpulanRow[]>,
      MateriMurid.find().select("_id studentId status createdAt updatedAt").lean() as unknown as Promise<MateriMuridRow[]>,
    ]);

    const studentNames = new Map(
      users
        .filter((user) => user.role === "MURID")
        .map((user) => [user._id.toString(), user.name || "Siswa"])
    );

    const rows: ReportRow[] = [
      ...users.map((user) => ({
        id: `user-${user._id.toString()}`,
        nama: user.name || "Pengguna",
        peran: roleLabel(user.role),
        aktivitas: `Akun baru terdaftar (${roleLabel(user.role)})`,
        waktu: timestamp(user),
        status: "Sukses" as const,
      })),
      ...kelas.map((item) => ({
        id: `kelas-${item._id.toString()}`,
        nama: "System Admin",
        peran: "Admin" as const,
        aktivitas: `Kelas ditambahkan: ${item.namaKelas || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...jurusan.map((item) => ({
        id: `jurusan-${item._id.toString()}`,
        nama: "System Admin",
        peran: "Admin" as const,
        aktivitas: `Jurusan ditambahkan: ${item.kodeJurusan || "-"} - ${item.namaJurusan || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...mataPelajaran.map((item) => ({
        id: `mapel-${item._id.toString()}`,
        nama: "System Admin",
        peran: "Admin" as const,
        aktivitas: `Mata pelajaran ditambahkan: ${item.code || "-"} - ${item.name || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...materi.map((item) => ({
        id: `materi-${item._id.toString()}`,
        nama: "Guru",
        peran: "Guru" as const,
        aktivitas: `Materi ditambahkan: ${item.title || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...assessment.map((item) => ({
        id: `assessment-${item._id.toString()}`,
        nama: "Guru",
        peran: "Guru" as const,
        aktivitas: `Assessment ditambahkan: ${item.title || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...nilai.map((item) => ({
        id: `nilai-${item._id.toString()}`,
        nama: "Guru",
        peran: "Guru" as const,
        aktivitas: `Nilai ditambahkan untuk ${item.name || "-"} (${item.subject || "-"})`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...tugas.map((item) => ({
        id: `tugas-${item._id.toString()}`,
        nama: "Guru",
        peran: "Guru" as const,
        aktivitas: `Tugas ditambahkan: ${item.title || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...pengumpulan.map((item) => ({
        id: `pengumpulan-${item._id.toString()}`,
        nama: studentNames.get(item.studentId?.toString() || "") || "Siswa",
        peran: "Siswa" as const,
        aktivitas: "Tugas dikumpulkan",
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
      ...materiMurid.map((item) => ({
        id: `materi-murid-${item._id.toString()}`,
        nama: studentNames.get(item.studentId?.toString() || "") || "Siswa",
        peran: "Siswa" as const,
        aktivitas: `Status materi diperbarui: ${item.status || "-"}`,
        waktu: timestamp(item),
        status: "Sukses" as const,
      })),
    ];

    rows.sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime());

    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error("GET ADMIN LAPORAN ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memuat laporan aktivitas." },
      { status: 500 }
    );
  }
}
