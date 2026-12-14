import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getMuridIdentity } from "@/lib/murid-auth";
import PengumpulanTugas from "@/models/PengumpulanTugas";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID pengumpulan tidak valid." }, { status: 400 });
    }
    const body = await request.json();
    const content = String(body.content ?? "").trim();
    if (!content || content.length > 10000) {
      return NextResponse.json({ success: false, message: "Isi pengumpulan wajib diisi (maksimal 10.000 karakter)." }, { status: 400 });
    }

    const submission = await PengumpulanTugas.findOneAndUpdate(
      { _id: id, studentId: murid.id },
      { content },
      { new: true, runValidators: true }
    );
    if (!submission) {
      return NextResponse.json({ success: false, message: "Pengumpulan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      message: "Pengumpulan berhasil diperbarui.",
      data: { _id: submission._id.toString(), content: submission.content, updatedAt: submission.updatedAt },
    });
  } catch (error) {
    console.error("PUT /api/murid/pengumpulan/[id]:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui pengumpulan." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID pengumpulan tidak valid." }, { status: 400 });
    }
    const submission = await PengumpulanTugas.findOneAndDelete({ _id: id, studentId: murid.id });
    if (!submission) {
      return NextResponse.json({ success: false, message: "Pengumpulan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Pengumpulan berhasil dihapus." });
  } catch (error) {
    console.error("DELETE /api/murid/pengumpulan/[id]:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus pengumpulan." }, { status: 500 });
  }
}
