import { NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "@/models/User";

const MONGODB_URI = process.env.MONGODB_URI;

async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI belum tersedia");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(MONGODB_URI);
}

/*
|--------------------------------------------------------------------------
| GET /api/users?role=GURU  atau  /api/users?role=MURID
|--------------------------------------------------------------------------
| Daftar user berdasarkan peran (dipakai form tambah kelas).
| Hanya mengirim _id, name, email — password tidak pernah ikut.
|--------------------------------------------------------------------------
*/

type UserRow = { _id: unknown; name?: string; email?: string };

export async function GET(request: Request) {
  try {
    const role = new URL(request.url).searchParams.get("role")?.toUpperCase();

    if (role !== "GURU" && role !== "MURID") {
      return NextResponse.json(
        { success: false, message: "Parameter role harus GURU atau MURID." },
        { status: 400 }
      );
    }

    await connectDB();

    const users = (await User.find({ role })
      .select("name email")
      .sort({ name: 1 })
      .lean()) as unknown as UserRow[];

    const data = users.map((u) => ({
      _id: String(u._id),
      name: u.name ?? "",
      email: u.email ?? "",
    }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET /api/users:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil data pengguna." },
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

    const siswa = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "MURID",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Data siswa berhasil ditambahkan.",
        data: { _id: siswa._id.toString(), name: siswa.name, email: siswa.email },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/users:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menambahkan data siswa." },
      { status: 500 }
    );
  }
}