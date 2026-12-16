import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getGuruIdentity, getGuruResourceFilter } from "@/lib/guru-auth";
import Materi from "@/models/Materi";

export async function GET(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  try {
    await connectDB();
    const data = await Materi.find(await getGuruResourceFilter(guru.id)).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: data.map((x) => ({ ...x, _id: x._id.toString() })) });
  } catch (error) {
    console.error("GET GURU MATERI ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memuat materi." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  try {
    await connectDB();
    const body = await request.json();
    if (!body.title?.trim()) return NextResponse.json({ success: false, message: "Judul materi wajib diisi." }, { status: 400 });
    if (!body.subject?.trim()) return NextResponse.json({ success: false, message: "Mata pelajaran wajib diisi." }, { status: 400 });
    if (!body.className?.trim()) return NextResponse.json({ success: false, message: "Nama kelas wajib diisi." }, { status: 400 });
    const doc = await Materi.create({
      title: body.title.trim(), subject: body.subject.trim(), className: body.className.trim(),
      status: body.status || "Draft", type: body.type || "PDF", size: body.size || "0 MB", kind: body.kind || "pdf",
      guruId: guru.id,
    });
    return NextResponse.json({ success: true, data: { ...doc.toObject(), _id: doc._id.toString() } }, { status: 201 });
  } catch (error) {
    console.error("POST GURU MATERI ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menyimpan materi." }, { status: 500 });
  }
}
