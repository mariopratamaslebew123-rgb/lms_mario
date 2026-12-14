import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import User from "@/models/User";
import Kelas from "@/models/Kelas";

export async function GET() {
  try {
    await connectDB();

    const guru = await User.find({ role: "GURU" })
      .select("_id name email")
      .sort({ name: 1 })
      .lean();

    const wali = await Kelas.find({ waliKelas: { $in: guru.map((g) => g._id) } })
      .select("_id namaKelas waliKelas")
      .lean();

    const guruData = guru.map((g) => ({
      _id: g._id.toString(),
      name: g.name,
      email: g.email,
      kelas: wali
        .filter((k) => k.waliKelas?.toString() === g._id.toString())
        .map((k) => ({ _id: k._id.toString(), namaKelas: k.namaKelas })),
    }));

    const semuaKelas = await Kelas.find().select("_id namaKelas waliKelas").lean();
    const totalSiswa = await User.countDocuments({ role: "MURID" });
    const kelasTanpaWali = semuaKelas
      .filter((k) => !k.waliKelas)
      .map((k) => ({ _id: k._id.toString(), namaKelas: k.namaKelas }));

    const guruBertugas = guruData.filter((g) => g.kelas.length > 0).length;

    return NextResponse.json({
      success: true,
      data: {
        guru: guruData,
        ringkasan: {
          totalGuru: guruData.length,
          totalSiswa,
          guruBertugas,
          kelasTanpaWali,
        },
      },
    });
  } catch (error) {
    console.error("GET GURU ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data guru." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (name.length < 3 || !email || password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Nama, email, dan password tidak valid." },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "Email sudah digunakan." },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);
    const guru = await User.create({ name, email, password: hashed, role: "GURU" });

    return NextResponse.json(
      {
        success: true,
        message: "Data guru berhasil ditambahkan.",
        data: { _id: guru._id.toString(), name: guru.name, email: guru.email },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST GURU ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menambahkan data guru." },
      { status: 500 }
    );
  }
}
