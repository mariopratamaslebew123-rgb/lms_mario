import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import User from "@/models/User";
import Kelas from "@/models/Kelas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID siswa tidak valid." }, { status: 400 });
    }
    const siswa = await User.findOne({ _id: id, role: "MURID" }).select("_id name email").lean();
    if (!siswa) {
      return NextResponse.json({ success: false, message: "Siswa tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { _id: siswa._id.toString(), name: siswa.name, email: siswa.email },
    });
  } catch (error) {
    console.error("GET SISWA ID ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal mengambil data siswa." }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "Nama, email, dan password tidak valid." }, { status: 400 });
    }
    if (await User.findOne({ email })) {
      return NextResponse.json({ success: false, message: "Email sudah digunakan." }, { status: 409 });
    }
    const siswa = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "MURID",
    });
    return NextResponse.json(
      { success: true, message: "Data siswa berhasil ditambahkan.", data: { _id: siswa._id.toString(), name, email } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST SISWA ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menambahkan data siswa." }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "ID siswa tidak valid." }, { status: 400 });
    }
    const siswa = await User.findOne({ _id: id, role: "MURID" });
    if (!siswa) {
      return NextResponse.json({ success: false, message: "Siswa tidak ditemukan." }, { status: 404 });
    }
    const body = await request.json();
    if (body.name?.trim()) siswa.name = body.name.trim();
    if (body.email?.trim()) {
      const email = body.email.trim().toLowerCase();
      if (await User.findOne({ email, _id: { $ne: id } })) {
        return NextResponse.json({ success: false, message: "Email sudah digunakan." }, { status: 409 });
      }
      siswa.email = email;
    }
    if (body.password) {
      if (String(body.password).length < 6) {
        return NextResponse.json({ success: false, message: "Password minimal 6 karakter." }, { status: 400 });
      }
      siswa.password = await bcrypt.hash(String(body.password), 10);
    }
    await siswa.save();
    return NextResponse.json({ success: true, message: "Data siswa berhasil diperbarui." });
  } catch (error) {
    console.error("PUT SISWA ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui data siswa." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "ID siswa tidak valid." }, { status: 400 });
    }
    const siswa = await User.findOneAndDelete({ _id: id, role: "MURID" });
    if (!siswa) {
      return NextResponse.json({ success: false, message: "Siswa tidak ditemukan." }, { status: 404 });
    }
    await Kelas.updateMany({ siswa: siswa._id }, { $pull: { siswa: siswa._id } });
    return NextResponse.json({ success: true, message: "Data siswa berhasil dihapus." });
  } catch (error) {
    console.error("DELETE SISWA ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus data siswa." }, { status: 500 });
  }
}
