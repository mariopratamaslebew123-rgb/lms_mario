import mongoose from "mongoose";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getGuruIdentity, getGuruResourceFilter } from "@/lib/guru-auth";
import AssessmentGuru from "@/models/AssessmentGuru";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB(); const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID tidak valid." }, { status: 400 });
  const body = await request.json();
  if (!body.subject?.trim()) return NextResponse.json({ success: false, message: "Mata pelajaran wajib diisi." }, { status: 400 });
  if (!body.className?.trim()) return NextResponse.json({ success: false, message: "Nama kelas wajib diisi." }, { status: 400 });
  const doc = await AssessmentGuru.findOneAndUpdate(
    { $and: [{ _id: id }, await getGuruResourceFilter(guru.id)] },
    {
      ...body,
      subject: body.subject.trim(),
      className: body.className.trim(),
      guruId: guru.id,
    },
    { new: true, runValidators: true }
  );
  if (!doc) return NextResponse.json({ success: false, message: "Assessment tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, data: doc });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB(); const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID tidak valid." }, { status: 400 });
  const doc = await AssessmentGuru.findOneAndDelete({ $and: [{ _id: id }, await getGuruResourceFilter(guru.id)] });
  if (!doc) return NextResponse.json({ success: false, message: "Assessment tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, message: "Assessment berhasil dihapus." });
}
