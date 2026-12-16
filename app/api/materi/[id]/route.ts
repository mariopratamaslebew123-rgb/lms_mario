import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import Materi from "@/models/Materi";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID materi tidak valid." }, { status: 400 });
    }
    const body = await request.json();
    const data = await Materi.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    if (!data) return NextResponse.json({ success: false, message: "Materi tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Materi berhasil diperbarui.", data });
  } catch (error) {
    console.error("PUT MATERI ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui materi." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID materi tidak valid." }, { status: 400 });
    }
    const data = await Materi.findByIdAndDelete(id);
    if (!data) return NextResponse.json({ success: false, message: "Materi tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Materi berhasil dihapus." });
  } catch (error) {
    console.error("DELETE MATERI ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus materi." }, { status: 500 });
  }
}
