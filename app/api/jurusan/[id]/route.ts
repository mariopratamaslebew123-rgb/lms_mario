
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import  {connectDB} from "@/lib/mongoodb";
import Jurusan from "@/models/Jurusan";
import Kelas from "@/models/Kelas";

type Context = {
  params: Promise<{ id: string }>;
};

// PUT: Mengubah jurusan
export async function PUT(
  request: Request,
  { params }: Context
) {
  try {
    await  connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "ID tidak valid" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const namaJurusan = body.namaJurusan?.trim();
    const kodeJurusan = body.kodeJurusan?.trim().toUpperCase();

    if (!namaJurusan || !kodeJurusan) {
      return NextResponse.json(
        { success: false, message: "Data jurusan wajib diisi" },
        { status: 400 }
      );
    }

    const duplicate = await Jurusan.findOne({
      _id: { $ne: id },
      $or: [
        { kodeJurusan },
        {
          namaJurusan: {
            $regex: `^${namaJurusan.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            $options: "i",
          },
        },
      ],
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "Nama atau kode jurusan sudah digunakan" },
        { status: 409 }
      );
    }

    const updated = await Jurusan.findByIdAndUpdate(
      id,
      {
        namaJurusan,
        kodeJurusan,
        deskripsi: body.deskripsi?.trim() || "",
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Jurusan tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Jurusan berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Gagal mengubah jurusan" },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus jurusan
export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    await  connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "ID tidak valid" },
        { status: 400 }
      );
    }

    // Jangan hapus jurusan yang masih digunakan kelas
    const kelasTerkait = await Kelas.countDocuments({
      jurusan: id,
    });

    if (kelasTerkait > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Jurusan masih digunakan oleh ${kelasTerkait} kelas. Pindahkan kelas ke jurusan lain terlebih dahulu.`,
        },
        { status: 409 }
      );
    }

    const deleted = await Jurusan.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Jurusan tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Jurusan berhasil dihapus",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Gagal menghapus jurusan" },
      { status: 500 }
    );
  }
}
