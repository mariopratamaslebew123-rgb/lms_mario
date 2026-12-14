import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getMuridIdentity } from "@/lib/murid-auth";
import Kelas from "@/models/Kelas";
import PengumpulanTugas from "@/models/PengumpulanTugas";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });

  try {
    await connectDB();
    const profile = await User.findOne({ _id: murid.id, role: "MURID" }).select("name email").lean();
    if (!profile) return NextResponse.json({ success: false, message: "Profil siswa tidak ditemukan." }, { status: 404 });
    return NextResponse.json({
      success: true,
      data: { id: profile._id.toString(), name: profile.name, email: profile.email },
    });
  } catch (error) {
    console.error("GET /api/murid/profil:", error);
    return NextResponse.json({ success: false, message: "Gagal memuat profil." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });

  try {
    await connectDB();
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (name.length < 3) return NextResponse.json({ success: false, message: "Nama minimal 3 karakter." }, { status: 400 });
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ success: false, message: "Format email tidak valid." }, { status: 400 });
    if (password && password.length < 6) return NextResponse.json({ success: false, message: "Password minimal 6 karakter." }, { status: 400 });
    if (await User.findOne({ email, _id: { $ne: murid.id } })) {
      return NextResponse.json({ success: false, message: "Email sudah digunakan." }, { status: 409 });
    }

    const update: { name: string; email: string; password?: string } = { name, email };
    if (password) update.password = await bcrypt.hash(password, 10);

    const profile = await User.findOneAndUpdate(
      { _id: murid.id, role: "MURID" },
      update,
      { new: true, runValidators: true }
    ).select("name email");
    if (!profile) return NextResponse.json({ success: false, message: "Profil siswa tidak ditemukan." }, { status: 404 });

    const response = NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui.",
      data: { id: profile._id.toString(), name: profile.name, email: profile.email },
    });
    response.cookies.set("token", "", { httpOnly: true, expires: new Date(0), path: "/" });
    return response;
  } catch (error) {
    console.error("PUT /api/murid/profil:", error);
    return NextResponse.json({ success: false, message: "Gagal memperbarui profil." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });

  try {
    await connectDB();
    if (!mongoose.Types.ObjectId.isValid(murid.id)) {
      return NextResponse.json({ success: false, message: "Identitas siswa tidak valid." }, { status: 400 });
    }

    const profile = await User.findOneAndDelete({ _id: murid.id, role: "MURID" });
    if (!profile) return NextResponse.json({ success: false, message: "Profil siswa tidak ditemukan." }, { status: 404 });

    await Promise.all([
      Kelas.updateMany({ siswa: profile._id }, { $pull: { siswa: profile._id } }),
      PengumpulanTugas.deleteMany({ studentId: profile._id }),
    ]);

    const response = NextResponse.json({ success: true, message: "Akun siswa berhasil dihapus." });
    response.cookies.set("token", "", { httpOnly: true, expires: new Date(0), path: "/" });
    return response;
  } catch (error) {
    console.error("DELETE /api/murid/profil:", error);
    return NextResponse.json({ success: false, message: "Gagal menghapus akun." }, { status: 500 });
  }
}
