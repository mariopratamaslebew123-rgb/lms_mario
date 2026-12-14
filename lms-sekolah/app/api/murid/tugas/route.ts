import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getMuridIdentity } from "@/lib/murid-auth";
import Kelas from "@/models/Kelas";
import PengumpulanTugas from "@/models/PengumpulanTugas";
import Tugas from "@/models/Tugas";

export async function GET(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const kelas = await Kelas.find({ siswa: murid.id }).select("namaKelas").lean();
    const namaKelas = kelas.map((item) => item.namaKelas);
    if (namaKelas.length === 0) return NextResponse.json({ success: true, data: [] });

    const [tugas, pengumpulan] = await Promise.all([
      Tugas.find({ className: { $in: namaKelas }, status: "Aktif" }).sort({ createdAt: -1 }).lean(),
      PengumpulanTugas.find({ studentId: murid.id }).lean(),
    ]);
    const submissions = new Map(pengumpulan.map((item) => [item.taskId.toString(), item]));
    const data = tugas.map((item) => {
      const submission = submissions.get(item._id.toString());
      return {
        _id: item._id.toString(),
        title: item.title,
        subject: item.subject,
        className: item.className,
        deadline: item.deadline,
        description: item.description,
        submission: submission
          ? {
              _id: submission._id.toString(),
              content: submission.content,
              updatedAt: submission.updatedAt,
            }
          : null,
      };
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET /api/murid/tugas:", error);
    return NextResponse.json({ success: false, message: "Gagal memuat tugas murid." }, { status: 500 });
  }
}
