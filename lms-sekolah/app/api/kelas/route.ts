
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {connectDB} from "@/lib/mongoodb";
import Kelas from "@/models/Kelas";
import User from "@/models/User";

// GET: Ambil daftar kelas beserta wali kelas dan jumlah siswa
export async function GET() {
  try {
    await connectDB();

    const kelas = await Kelas.find()
      .populate("waliKelas", "name")
      .sort({ tahunAkademik: -1, namaKelas: 1 })
      .lean();

    const data = kelas.map((item) => ({
      _id: item._id.toString(),
      namaKelas: item.namaKelas,
      tingkat: item.tingkat,
      waliKelas: item.waliKelas
        ? {
            _id: item.waliKelas._id.toString(),
            name: item.waliKelasName || item.waliKelas.name,
          }
        : item.waliKelasName
          ? { _id: "", name: item.waliKelasName }
          : null,
      jumlahSiswa: Array.isArray(item.siswa) ? item.siswa.length : 0,
      tahunAkademik: item.tahunAkademik,
    }));

    return NextResponse.json({
      success: true,
      data,
      kelas: data,
    });
  } catch (error) {
    console.error("GET KELAS ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data kelas",
      },
      { status: 500 }
    );
  }
}

// POST: Tambah kelas baru
export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    const { namaKelas, tingkat, siswa = [], jurusan, tahunAkademik } = body;
    const waliKelasName = String(body.waliKelas ?? "").trim();

    // Validasi input
    if (
      !namaKelas?.trim() ||
      !tingkat ||
      !waliKelasName ||
      !tahunAkademik?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Semua data wajib diisi",
        },
        { status: 400 }
      );
    }

    if (!["X", "XI", "XII"].includes(tingkat)) {
      return NextResponse.json(
        {
          success: false,
          message: "Tingkat kelas tidak valid",
        },
        { status: 400 }
      );
    }

    const guru = mongoose.Types.ObjectId.isValid(waliKelasName)
      ? await User.findOne({ _id: waliKelasName, role: "GURU" })
      : await User.findOne({
          role: "GURU",
          name: { $regex: `^${waliKelasName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        });

    const siswaIds = Array.isArray(siswa)
      ? siswa.filter((id: string) => mongoose.Types.ObjectId.isValid(id))
      : [];

    if (siswaIds.length > 0) {
      const jumlahMuridValid = await User.countDocuments({
        _id: { $in: siswaIds },
        role: "MURID",
      });

      if (jumlahMuridValid !== siswaIds.length) {
        return NextResponse.json(
          {
            success: false,
            message: "Terdapat siswa yang tidak valid",
          },
          { status: 400 }
        );
      }
    }

    // Simpan kelas baru
    const kelasBaru = await Kelas.create({
      namaKelas: namaKelas.trim(),
      tingkat,
      ...(guru ? { waliKelas: guru._id } : {}),
      waliKelasName,
      siswa: siswaIds,
      ...(jurusan && mongoose.Types.ObjectId.isValid(jurusan) ? { jurusan } : {}),
      tahunAkademik: tahunAkademik.trim(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Kelas berhasil ditambahkan",
        data: {
          id: kelasBaru._id.toString(),
          namaKelas: kelasBaru.namaKelas,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST KELAS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menambahkan kelas",
      },
      { status: 500 }
    );
  }
}
