import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import MataPelajaran from "@/models/MataPelajaran";

export async function GET() {
  try {
    await connectDB();
    const data = await MataPelajaran.find().sort({ code: 1 }).lean();
    return NextResponse.json({
      success: true,
      data: data.map((item) => ({
        ...item,
        id: item._id.toString(),
        curriculum: item.curriculum || "Merdeka",
        status: item.status || "Draft",
      })),
    });
  } catch (error) {
    console.error("GET MATA PELAJARAN ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memuat mata pelajaran." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const code = String(body.code ?? "").trim();
    const name = String(body.name ?? "").trim();
    if (!code || !name) return NextResponse.json({ success: false, message: "Kode dan nama mata pelajaran wajib diisi." }, { status: 400 });
    if (await MataPelajaran.findOne({ code })) return NextResponse.json({ success: false, message: "Kode mata pelajaran sudah digunakan." }, { status: 409 });
    const data = await MataPelajaran.create({
      code,
      name,
      teacherName: String(body.teacherName ?? "-").trim(),
      className: String(body.className ?? "Semua Kelas").trim(),
      academicYear: String(body.academicYear ?? "2026/2027").trim(),
      curriculum: body.curriculum === "K13" ? "K13" : "Merdeka",
      status: body.status === "Aktif" ? "Aktif" : "Draft",
    });
    return NextResponse.json({ success: true, message: "Mata pelajaran berhasil ditambahkan.", data }, { status: 201 });
  } catch (error) {
    console.error("POST MATA PELAJARAN ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menambahkan mata pelajaran." }, { status: 500 });
  }
}
