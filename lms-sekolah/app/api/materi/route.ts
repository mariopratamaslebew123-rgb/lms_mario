import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import Materi from "@/models/Materi";

export async function GET() {
  await connectDB();
  const data = await Materi.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({
    success: true,
    data: data.map((item) => ({
      ...item,
      _id: item._id.toString(),
    })),
  });
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ success: false, message: "Judul materi wajib diisi." }, { status: 400 });
    }

    const data = await Materi.create({
      title,
      subject: String(body.subject ?? "Umum").trim(),
      className: String(body.className ?? "Semua Kelas").trim(),
      status: body.status === "Published" ? "Published" : "Draft",
      type: String(body.type ?? "PDF").trim(),
      size: String(body.size ?? "0 MB").trim(),
      kind: String(body.kind ?? "pdf").trim(),
    });

    return NextResponse.json(
      { success: true, message: "Materi berhasil ditambahkan.", data: { ...data.toObject(), _id: data._id.toString() } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST MATERI ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menyimpan materi." }, { status: 500 });
  }
}
