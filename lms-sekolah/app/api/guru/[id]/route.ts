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
      return NextResponse.json({ success: false, message: "ID guru tidak valid." }, { status: 400 });
    }
    const guru = await User.findOne({ _id: id, role: "GURU" }).select("_id name email").lean();
    if (!guru) {
      return NextResponse.json({ success: false, message: "Guru tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { _id: guru._id.toString(), name: guru.name, email: guru.email },
    });
  } catch (error) {
    console.error("GET GURU ID ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal mengambil data guru." }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "ID guru tidak valid." }, { status: 400 });
    }
    const body = await request.json();
    const guru = await User.findOne({ _id: id, role: "GURU" });
    if (!guru) {
      return NextResponse.json({ success: false, message: "Guru tidak ditemukan." }, { status: 404 });
    }

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password ? String(body.password) : "";

    if (name && name.length < 3) {
      return NextResponse.json({ success: false, message: "Nama guru minimal 3 karakter." }, { status: 400 });
    }
    if (email) {
      const emailDipakai = await User.findOne({ email, _id: { $ne: id } });
      if (emailDipakai) {
        return NextResponse.json({ success: false, message: "Email sudah digunakan." }, { status: 409 });
      }
    }

    if (name) guru.name = name;
    if (email) guru.email = email;
    if (password) {
      if (password.length < 6) {
        return NextResponse.json({ success: false, message: "Password minimal 6 karakter." }, { status: 400 });
      }
      guru.password = await bcrypt.hash(password, 10);
    }
    await guru.save();

    return NextResponse.json({ success: true, message: "Data guru berhasil diperbarui." });
  } catch (error) {
    console.error("PUT GURU ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui data guru." }, { status: 500 });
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
      return NextResponse.json({ success: false, message: "ID guru tidak valid." }, { status: 400 });
    }
    const guru = await User.findOneAndDelete({ _id: id, role: "GURU" });
    if (!guru) {
      return NextResponse.json({ success: false, message: "Guru tidak ditemukan." }, { status: 404 });
    }
    await Kelas.updateMany({ waliKelas: guru._id }, { $unset: { waliKelas: "" } });
    return NextResponse.json({ success: true, message: "Data guru berhasil dihapus." });
  } catch (error) {
    console.error("DELETE GURU ERROR:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus data guru." }, { status: 500 });
  }
}
