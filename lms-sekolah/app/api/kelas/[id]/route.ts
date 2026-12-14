
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import  {connectDB} from "@/lib/mongoodb";
import Kelas from "@/models/Kelas";
import User from "@/models/User";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "ID kelas tidak valid" },
        { status: 400 }
      );
    }

    const kelas = await Kelas.findById(id).lean();

    if (!kelas) {
      return NextResponse.json(
        { success: false, message: "Kelas tidak ditemukan" },
        { status: 404 }
      );
    }

    const userIds = [
      ...(kelas.waliKelas ? [kelas.waliKelas] : []),
      ...kelas.siswa,
    ];
    const users = await User.find({ _id: { $in: userIds } }).select("_id name email").lean();
    const usersById = new Map(users.map((user) => [user._id.toString(), user]));
    const waliKelas = kelas.waliKelas
      ? usersById.get(kelas.waliKelas.toString())
      : undefined;

    const data = {
      _id: kelas._id.toString(),
      namaKelas: kelas.namaKelas,
      tingkat: kelas.tingkat,
      waliKelasName: kelas.waliKelasName || waliKelas?.name || "",
      waliKelas: waliKelas
        ? {
            _id: waliKelas._id.toString(),
            name: kelas.waliKelasName || waliKelas.name,
            email: waliKelas.email,
          }
        : kelas.waliKelasName
          ? { _id: "", name: kelas.waliKelasName, email: "" }
          : null,
      siswa: kelas.siswa.flatMap((siswaId: mongoose.Types.ObjectId) => {
        const siswa = usersById.get(siswaId.toString());
        return siswa
          ? [{ _id: siswa._id.toString(), name: siswa.name, email: siswa.email }]
          : [];
      }),
      tahunAkademik: kelas.tahunAkademik,
    };

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET DETAIL KELAS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil detail kelas" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID kelas tidak valid" }, { status: 400 });
    }

    const body = await request.json();
    const kelas = await Kelas.findById(id);
    if (!kelas) {
      return NextResponse.json({ success: false, message: "Kelas tidak ditemukan" }, { status: 404 });
    }

    if (body.namaKelas?.trim()) kelas.namaKelas = body.namaKelas.trim();
    if (body.tingkat) kelas.tingkat = body.tingkat;
    if (body.tahunAkademik?.trim()) kelas.tahunAkademik = body.tahunAkademik.trim();

    if (typeof body.waliKelas === "string" && body.waliKelas.trim()) {
      const waliKelasName = body.waliKelas.trim();
      const guru = mongoose.Types.ObjectId.isValid(waliKelasName)
        ? await User.findOne({ _id: waliKelasName, role: "GURU" })
        : await User.findOne({
            role: "GURU",
            name: { $regex: `^${waliKelasName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
          });
      kelas.waliKelasName = waliKelasName;
      kelas.waliKelas = guru?._id;
    }

    if (body.jurusan) {
      if (!mongoose.Types.ObjectId.isValid(body.jurusan)) {
        return NextResponse.json({ success: false, message: "Jurusan tidak valid" }, { status: 400 });
      }
      kelas.jurusan = body.jurusan;
    }

    if (Array.isArray(body.siswa)) {
      const validIds = body.siswa.filter((value: string) => mongoose.Types.ObjectId.isValid(value));
      kelas.siswa = validIds;
    }

    await kelas.save();
    return NextResponse.json({ success: true, message: "Data kelas berhasil diperbarui" });
  } catch (error) {
    console.error("PUT KELAS ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui data kelas" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "ID kelas tidak valid" },
        { status: 400 }
      );
    }

    const kelas = await Kelas.findByIdAndDelete(id);

    if (!kelas) {
      return NextResponse.json(
        { success: false, message: "Kelas tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data kelas berhasil dihapus",
    });
  } catch (error) {
    console.error("DELETE KELAS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menghapus data kelas",
      },
      { status: 500 }
    );
  }
}
