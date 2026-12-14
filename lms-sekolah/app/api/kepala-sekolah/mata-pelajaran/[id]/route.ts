import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import MataPelajaran from "@/models/MataPelajaran";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID mata pelajaran tidak valid." }, { status: 400 });
    const body = await request.json();
    const code = String(body.code ?? "").trim();
    const name = String(body.name ?? "").trim();
    if (!code || !name) return NextResponse.json({ success: false, message: "Kode dan nama mata pelajaran wajib diisi." }, { status: 400 });
    if (await MataPelajaran.findOne({ code, _id: { $ne: id } })) {
      return NextResponse.json({ success: false, message: "Kode mata pelajaran sudah digunakan." }, { status: 409 });
    }
    const data = await MataPelajaran.findByIdAndUpdate(
      id,
      {
        code,
        name,
        teacherName: String(body.teacherName ?? "-").trim(),
        className: String(body.className ?? "Semua Kelas").trim(),
        academicYear: String(body.academicYear ?? "2026/2027").trim(),
        curriculum: body.curriculum === "K13" ? "K13" : "Merdeka",
        status: body.status === "Aktif" ? "Aktif" : "Draft",
      },
      { new: true, runValidators: true }
    );
    if (!data) return NextResponse.json({ success: false, message: "Mata pelajaran tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Mata pelajaran berhasil diperbarui.", data });
  } catch (error) {
    console.error("PUT MATA PELAJARAN ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui mata pelajaran." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "ID mata pelajaran tidak valid." }, { status: 400 });
  const data = await MataPelajaran.findByIdAndDelete(id);
  if (!data) return NextResponse.json({ success: false, message: "Mata pelajaran tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, message: "Mata pelajaran berhasil dihapus." });
}
