import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getGuruIdentity, getGuruResourceFilter } from "@/lib/guru-auth";
import Nilai from "@/models/Nilai";

export async function GET(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB();
  const data = await Nilai.find(await getGuruResourceFilter(guru.id)).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: data.map((x) => ({ ...x, _id: x._id.toString() })) });
}

export async function POST(request: NextRequest) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB();
  const body = await request.json();
  if (!body.name?.trim() || !body.nim?.trim()) return NextResponse.json({ success: false, message: "Nama dan NIM wajib diisi." }, { status: 400 });
  const assessment = Number(body.assessment || 0);
  const task = Number(body.task || 0);
  const final = Number(body.final ?? ((assessment + task) / 2));
  const doc = await Nilai.create({
    name: body.name.trim(), nim: body.nim.trim(), subject: body.subject || "Umum",
    className: body.className || "Umum", assessment, task, final,
    status: final >= 70 ? "Lulus" : "Remedial", guruId: guru.id,
  });
  return NextResponse.json({ success: true, data: { ...doc.toObject(), _id: doc._id.toString() } }, { status: 201 });
}
