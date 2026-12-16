import mongoose from "mongoose";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getGuruIdentity, getGuruResourceFilter } from "@/lib/guru-auth";
import Nilai from "@/models/Nilai";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB(); const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID tidak valid." }, { status: 400 });
  const body = await request.json();
  if (body.assessment !== undefined && body.task !== undefined) {
    body.final = Number(body.final ?? ((Number(body.assessment) + Number(body.task)) / 2));
  }
  if (body.final !== undefined) body.status = Number(body.final) >= 70 ? "Lulus" : "Remedial";
  const doc = await Nilai.findOneAndUpdate(
    { $and: [{ _id: id }, await getGuruResourceFilter(guru.id)] },
    { ...body, guruId: guru.id },
    { new: true, runValidators: true }
  );
  if (!doc) return NextResponse.json({ success: false, message: "Nilai tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, data: doc });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guru = getGuruIdentity(request);
  if (!guru) return NextResponse.json({ success: false, message: "Silakan masuk dengan akun guru." }, { status: 401 });
  await connectDB(); const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID tidak valid." }, { status: 400 });
  const doc = await Nilai.findOneAndDelete({ $and: [{ _id: id }, await getGuruResourceFilter(guru.id)] });
  if (!doc) return NextResponse.json({ success: false, message: "Nilai tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, message: "Nilai berhasil dihapus." });
}
