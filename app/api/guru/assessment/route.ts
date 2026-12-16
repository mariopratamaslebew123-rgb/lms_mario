import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getGuruIdentity, getGuruResourceFilter } from "@/lib/guru-auth";
import AssessmentGuru from "@/models/AssessmentGuru";

export async function GET(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB();
  const data = await AssessmentGuru.find(await getGuruResourceFilter(guru.id)).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: data.map((x) => ({ ...x, id: x._id.toString() })) });
}

export async function POST(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB();
  const body = await request.json();
  if (!body.title?.trim()) return NextResponse.json({ success: false, message: "Judul assessment wajib diisi." }, { status: 400 });
  if (!body.subject?.trim()) return NextResponse.json({ success: false, message: "Mata pelajaran wajib diisi." }, { status: 400 });
  if (!body.className?.trim()) return NextResponse.json({ success: false, message: "Nama kelas wajib diisi." }, { status: 400 });
  const doc = await AssessmentGuru.create({
    title: body.title.trim(), detail: body.detail || "", subject: body.subject.trim(),
    className: body.className.trim(), schedule: body.schedule || "Belum dijadwalkan",
    participant: body.participant || "-", status: body.status || "Draft", guruId: guru.id,
  });
  return NextResponse.json({ success: true, data: { ...doc.toObject(), id: doc._id.toString() } }, { status: 201 });
}
