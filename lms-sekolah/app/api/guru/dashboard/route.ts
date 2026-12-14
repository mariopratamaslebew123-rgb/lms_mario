import { NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Kelas from "@/models/Kelas";
import User from "@/models/User";

const MONGOODB_URI = process.env.MONGOODB_URI;

async function connectDB() {
  if (!MONGOODB_URI) {
    throw new Error("MONGOODB_URI belum tersedia");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(MONGOODB_URI);
}

type GuruRow = { _id: mongoose.Types.ObjectId; name?: string; email?: string };
type KelasRow = {
  _id: mongoose.Types.ObjectId;
  namaKelas?: string;
  waliKelas?: mongoose.Types.ObjectId | null;
};
type KelasRingkas = { _id: string; namaKelas: string };

/*
|--------------------------------------------------------------------------
| GET /api/guru
|--------------------------------------------------------------------------
| Daftar guru (User dengan role GURU) beserta kelas yang ia walikan,
| dan ringkasan untuk kartu di bagian atas halaman.
|--------------------------------------------------------------------------
*/

export async function GET() {
  try {
    await connectDB();

    const [guruRows, kelasRows, totalSiswa] = await Promise.all([
      User.find({ role: "GURU" })
        .select("name email")
        .sort({ name: 1 })
        .lean() as unknown as Promise<GuruRow[]>,
      Kelas.find({}).select("namaKelas waliKelas").lean() as unknown as Promise<KelasRow[]>,
      User.countDocuments({ role: "MURID" }),
    ]);

    const kelasPerGuru = new Map<string, KelasRingkas[]>();
    const kelasTanpaWali: KelasRingkas[] = [];

    for (const k of kelasRows) {
      const item = { _id: String(k._id), namaKelas: k.namaKelas ?? "-" };

      if (!k.waliKelas) {
        kelasTanpaWali.push(item);
        continue;
      }

      const key = String(k.waliKelas);
      kelasPerGuru.set(key, [...(kelasPerGuru.get(key) ?? []), item]);
    }

    const guru = guruRows.map((g) => ({
      _id: String(g._id),
      name: g.name ?? "",
      email: g.email ?? "",
      kelas: kelasPerGuru.get(String(g._id)) ?? [],
    }));

    return NextResponse.json({
      success: true,
      data: {
        guru,
        ringkasan: {
          totalGuru: guru.length,
          totalSiswa,
          guruBertugas: guru.filter((g) => g.kelas.length > 0).length,
          kelasTanpaWali,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/guru:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil data guru." },
      { status: 500 }
    );
  }
}

/*
|--------------------------------------------------------------------------
| POST /api/guru
|--------------------------------------------------------------------------
| Membuat akun guru baru (User dengan role GURU).
| Password disimpan dalam bentuk hash bcrypt.
|--------------------------------------------------------------------------
*/

export async function POST(request: Request) {
  try {
    await connectDB();

    const body = (await request.json()) as Record<string, unknown>;

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (name.length < 3) {
      return NextResponse.json(
        { success: false, message: "Nama lengkap minimal 3 karakter." },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const sudahAda = await User.findOne({ email }).lean();

    if (sudahAda) {
      return NextResponse.json(
        { success: false, message: "Email sudah terdaftar." },
        { status: 409 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    await User.create({ name, email, password: hashed, role: "GURU" });

    return NextResponse.json(
      { success: true, message: "Guru berhasil ditambahkan." },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/guru:", error);

    return NextResponse.json(
      { success: false, message: "Gagal menyimpan data guru." },
      { status: 500 }
    );
  }
}