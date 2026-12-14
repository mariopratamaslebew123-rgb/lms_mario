import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import User from "@/models/User";

function getKurikulumId(request: NextRequest): string | null {
  const token = request.cookies.get("token")?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;

  try {
    const payload = jwt.verify(token, secret);
    if (
      typeof payload === "string" ||
      payload.role !== "WAKAKURI" ||
      typeof payload.id !== "string" ||
      !mongoose.Types.ObjectId.isValid(payload.id)
    ) {
      return null;
    }
    return payload.id;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const id = getKurikulumId(request);
  if (!id) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun kurikulum." }, { status: 401 });
  }

  try {
    await connectDB();
    const profile = await User.findOne({ _id: id, role: "WAKAKURI" }).select("name email").lean();
    if (!profile) {
      return NextResponse.json({ success: false, message: "Profil kurikulum tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { id: profile._id.toString(), name: profile.name, email: profile.email },
    });
  } catch (error) {
    console.error("GET /api/kurikulum/profil:", error);
    return NextResponse.json({ success: false, message: "Gagal memuat profil kurikulum." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const id = getKurikulumId(request);
  if (!id) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun kurikulum." }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (name.length < 3) {
      return NextResponse.json({ success: false, message: "Nama minimal 3 karakter." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ success: false, message: "Format email tidak valid." }, { status: 400 });
    }
    if (password && password.length < 6) {
      return NextResponse.json({ success: false, message: "Password minimal 6 karakter." }, { status: 400 });
    }
    if (await User.findOne({ email, _id: { $ne: id } })) {
      return NextResponse.json({ success: false, message: "Email sudah digunakan." }, { status: 409 });
    }

    const update: { name: string; email: string; password?: string } = { name, email };
    if (password) update.password = await bcrypt.hash(password, 10);
    const profile = await User.findOneAndUpdate(
      { _id: id, role: "WAKAKURI" },
      update,
      { new: true, runValidators: true }
    ).select("name email");

    if (!profile) {
      return NextResponse.json({ success: false, message: "Profil kurikulum tidak ditemukan." }, { status: 404 });
    }
    const response = NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui. Silakan masuk kembali.",
      data: { id: profile._id.toString(), name: profile.name, email: profile.email },
    });
    response.cookies.set("token", "", { expires: new Date(0), httpOnly: true, path: "/" });
    return response;
  } catch (error) {
    console.error("PUT /api/kurikulum/profil:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui profil kurikulum." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const id = getKurikulumId(request);
  if (!id) {
    return NextResponse.json({ success: false, message: "Silakan masuk dengan akun kurikulum." }, { status: 401 });
  }

  try {
    await connectDB();
    const profile = await User.findOneAndDelete({ _id: id, role: "WAKAKURI" });
    if (!profile) {
      return NextResponse.json({ success: false, message: "Profil kurikulum tidak ditemukan." }, { status: 404 });
    }
    const response = NextResponse.json({ success: true, message: "Akun kurikulum berhasil dihapus." });
    response.cookies.set("token", "", { expires: new Date(0), httpOnly: true, path: "/" });
    return response;
  } catch (error) {
    console.error("DELETE /api/kurikulum/profil:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus akun kurikulum." }, { status: 500 });
  }
}
