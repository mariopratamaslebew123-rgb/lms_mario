import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongoodb";
import User from "@/models/User";

function identity(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;
  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload === "string" || payload.role !== "KEPSEK" || typeof payload.id !== "string") return null;
    if (!mongoose.Types.ObjectId.isValid(payload.id)) return null;
    return payload.id;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const id = identity(request);
  if (!id) return NextResponse.json({ success: false, message: "Silakan masuk sebagai kepala sekolah." }, { status: 401 });
  await connectDB();
  const data = await User.findOne({ _id: id, role: "KEPSEK" }).select("name email").lean();
  if (!data) return NextResponse.json({ success: false, message: "Profil kepala sekolah tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ success: true, data: { id: data._id.toString(), name: data.name, email: data.email } });
}

export async function PUT(request: NextRequest) {
  const id = identity(request);
  if (!id) return NextResponse.json({ success: false, message: "Silakan masuk sebagai kepala sekolah." }, { status: 401 });
  await connectDB();
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (name.length < 3) return NextResponse.json({ success: false, message: "Nama minimal 3 karakter." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ success: false, message: "Format email tidak valid." }, { status: 400 });
  if (password && password.length < 6) return NextResponse.json({ success: false, message: "Password minimal 6 karakter." }, { status: 400 });
  if (await User.findOne({ email, _id: { $ne: id } })) return NextResponse.json({ success: false, message: "Email sudah digunakan." }, { status: 409 });

  const update: { name: string; email: string; password?: string } = { name, email };
  if (password) update.password = await bcrypt.hash(password, 10);
  const data = await User.findOneAndUpdate({ _id: id, role: "KEPSEK" }, update, { new: true, runValidators: true }).select("name email");
  if (!data) return NextResponse.json({ success: false, message: "Profil kepala sekolah tidak ditemukan." }, { status: 404 });

  const response = NextResponse.json({ success: true, message: "Profil berhasil diperbarui.", data: { id: data._id.toString(), name: data.name, email: data.email } });
  response.cookies.set("token", "", { expires: new Date(0), httpOnly: true, path: "/" });
  return response;
}

export async function DELETE(request: NextRequest) {
  const id = identity(request);
  if (!id) return NextResponse.json({ success: false, message: "Silakan masuk sebagai kepala sekolah." }, { status: 401 });
  await connectDB();
  const data = await User.findOneAndDelete({ _id: id, role: "KEPSEK" });
  if (!data) return NextResponse.json({ success: false, message: "Profil kepala sekolah tidak ditemukan." }, { status: 404 });
  const response = NextResponse.json({ success: true, message: "Akun kepala sekolah berhasil dihapus." });
  response.cookies.set("token", "", { expires: new Date(0), httpOnly: true, path: "/" });
  return response;
}
