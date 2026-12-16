import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getGuruIdentity, getGuruResourceFilter } from "@/lib/guru-auth";
import Tugas from "@/models/Tugas";

export async function GET(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB();
  const data = await Tugas.find(await getGuruResourceFilter(guru.id)).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: data.map((x) => ({ ...x, _id: x._id.toString() })) });
}

export async function POST(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB();
  const body = await request.json();
  if (!body.title?.trim()) return NextResponse.json({ success: false, message: "Judul tugas wajib diisi." }, { status: 400 });
  if (!body.subject?.trim()) return NextResponse.json({ success: false, message: "Mata pelajaran wajib diisi." }, { status: 400 });
  if (!body.className?.trim()) return NextResponse.json({ success: false, message: "Nama kelas wajib diisi." }, { status: 400 });
  const doc = await Tugas.create({
    title: body.title.trim(), subject: body.subject.trim(), className: body.className.trim(),
    deadline: body.deadline || "", description: body.description || "", progress: body.progress || "0/0",
    status: body.status || "Aktif", guruId: guru.id,
  });
  return NextResponse.json({ success: true, data: { ...doc.toObject(), _id: doc._id.toString() } }, { status: 201 });
}
