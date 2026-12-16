import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import AssessmentGuru from "@/models/AssessmentGuru";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID assessment tidak valid." }, { status: 400 });
    const data = await AssessmentGuru.findByIdAndUpdate(id, await request.json(), { new: true, runValidators: true });
    if (!data) return NextResponse.json({ success: false, message: "Assessment tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Assessment berhasil diperbarui.", data });
  } catch (error) {
    console.error("PUT ASSESSMENT ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui assessment." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID assessment tidak valid." }, { status: 400 });
    const data = await AssessmentGuru.findByIdAndDelete(id);
    if (!data) return NextResponse.json({ success: false, message: "Assessment tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Assessment berhasil dihapus." });
  } catch (error) {
    console.error("DELETE ASSESSMENT ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus assessment." }, { status: 500 });
  }
}
