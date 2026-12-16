import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import Nilai from "@/models/Nilai";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID nilai tidak valid." }, { status: 400 });
  const data = await Nilai.findByIdAndUpdate(id, await request.json(), { new: true, runValidators: true });
  if (!data) return NextResponse.json({ success: false, message: "Data nilai tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, message: "Nilai berhasil diperbarui.", data });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID nilai tidak valid." }, { status: 400 });
  const data = await Nilai.findByIdAndDelete(id);
  if (!data) return NextResponse.json({ success: false, message: "Data nilai tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, message: "Nilai berhasil dihapus." });
}
