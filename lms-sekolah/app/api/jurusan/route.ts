
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import Jurusan from "@/models/Jurusan";

// GET: Menampilkan semua jurusan
export async function GET() {
  try {
    await connectDB();

    const jurusan = await Jurusan.find()
      .sort({ namaJurusan: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: jurusan.map((j) => ({
        id: j._id.toString(),
        _id: j._id.toString(),
        namaJurusan: j.namaJurusan,
        kodeJurusan: j.kodeJurusan,
        deskripsi: j.deskripsi || "",
      })),
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil jurusan" },
      { status: 500 }
    );
  }
}

// POST: Menambah jurusan
export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    const namaJurusan = body.namaJurusan?.trim();
    const kodeJurusan = body.kodeJurusan?.trim().toUpperCase();
    const deskripsi = body.deskripsi?.trim() || "";

    if (!namaJurusan || !kodeJurusan) {
      return NextResponse.json(
        {
          success: false,
          message: "Nama dan kode jurusan wajib diisi",
        },
        { status: 400 }
      );
    }

    const existing = await Jurusan.findOne({
      $or: [
        { kodeJurusan },
        { namaJurusan: {
          $regex: `^${namaJurusan.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          $options: "i",
        }},
      ],
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "Nama atau kode jurusan sudah digunakan",
        },
        { status: 409 }
      );
    }

    const data = await Jurusan.create({
      namaJurusan,
      kodeJurusan,
      deskripsi,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Jurusan berhasil ditambahkan",
        data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Gagal menambahkan jurusan" },
      { status: 500 }
    );
  }
}
