import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getMuridIdentity } from "@/lib/murid-auth";
import Kelas from "@/models/Kelas";
import PengumpulanTugas from "@/models/PengumpulanTugas";
import Tugas from "@/models/Tugas";

export async function POST(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await request.json();
    const taskId = String(body.taskId ?? "");
    const content = String(body.content ?? "").trim();
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ success: false, message: "Tugas tidak valid." }, { status: 400 });
    }
    if (!content || content.length > 10000) {
      return NextResponse.json({ success: false, message: "Isi pengumpulan wajib diisi (maksimal 10.000 karakter)." }, { status: 400 });
    }

    const kelas = await Kelas.find({ siswa: murid.id }).select("namaKelas").lean();
    const namaKelas = kelas.map((item) => item.namaKelas);
    const tugas = await Tugas.findOne({ _id: taskId, className: { $in: namaKelas }, status: "Aktif" });
    if (!tugas) {
      return NextResponse.json({ success: false, message: "Tugas tidak ditemukan atau bukan untuk kelas Anda." }, { status: 404 });
    }
    if (await PengumpulanTugas.exists({ taskId, studentId: murid.id })) {
      return NextResponse.json({ success: false, message: "Tugas ini sudah dikumpulkan. Gunakan Edit untuk memperbarui." }, { status: 409 });
    }

    const submission = await PengumpulanTugas.create({ taskId, studentId: murid.id, content });
    return NextResponse.json({
      success: true,
      message: "Tugas berhasil dikumpulkan.",
      data: { _id: submission._id.toString(), content: submission.content, updatedAt: submission.updatedAt },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json({ success: false, message: "Isi pengumpulan tidak valid." }, { status: 400 });
    }
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      return NextResponse.json({ success: false, message: "Tugas ini sudah dikumpulkan." }, { status: 409 });
    }
    console.error("POST /api/murid/pengumpulan:", error);
    return NextResponse.json({ success: false, message: "Gagal mengumpulkan tugas." }, { status: 500 });
  }
}
