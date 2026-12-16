import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import AssessmentGuru from "@/models/AssessmentGuru";

export async function GET() {
  await connectDB();
  const data = await AssessmentGuru.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: data.map((item) => ({ ...item, id: item._id.toString() })) });
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    if (!title) return NextResponse.json({ success: false, message: "Judul assessment wajib diisi." }, { status: 400 });
    const data = await AssessmentGuru.create({
      title,
      detail: String(body.detail ?? "").trim(),
      subject: String(body.subject ?? "Umum").trim(),
      className: String(body.className ?? "Semua Kelas").trim(),
      schedule: String(body.schedule ?? "Belum dijadwalkan").trim(),
      participant: String(body.participant ?? "-").trim(),
      status: body.status || "Draft",
    });
    return NextResponse.json(
      { success: true, message: "Assessment berhasil ditambahkan.", data: { ...data.toObject(), id: data._id.toString() } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST ASSESSMENT ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menyimpan assessment." }, { status: 500 });
  }
}
