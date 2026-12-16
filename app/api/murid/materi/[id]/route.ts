import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getMuridIdentity } from "@/lib/murid-auth";
import MateriMurid from "@/models/MateriMurid";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID koleksi tidak valid." }, { status: 400 });
    }
    const body = await request.json();
    const allowed = ["Belum Dipelajari", "Sedang Dipelajari", "Selesai"];
    const status = String(body.status ?? "");
    const note = String(body.note ?? "").trim();
    if (!allowed.includes(status)) {
      return NextResponse.json({ success: false, message: "Status materi tidak valid." }, { status: 400 });
    }
    if (note.length > 5000) {
      return NextResponse.json({ success: false, message: "Catatan maksimal 5.000 karakter." }, { status: 400 });
    }

    const record = await MateriMurid.findOneAndUpdate(
      { _id: id, studentId: murid.id },
      { status, note },
      { new: true, runValidators: true }
    );
    if (!record) {
      return NextResponse.json({ success: false, message: "Materi tersimpan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Status dan catatan materi berhasil diperbarui.",
      data: { id: record._id.toString(), status: record.status, note: record.note },
    });
  } catch (error) {
    console.error("PUT /api/murid/materi/[id]:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui materi tersimpan." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID koleksi tidak valid." }, { status: 400 });
    }
    const record = await MateriMurid.findOneAndDelete({ _id: id, studentId: murid.id });
    if (!record) {
      return NextResponse.json({ success: false, message: "Materi tersimpan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Materi berhasil dihapus dari koleksi." });
  } catch (error) {
    console.error("DELETE /api/murid/materi/[id]:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus materi tersimpan." }, { status: 500 });
  }
}
