import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import { getMuridIdentity } from "@/lib/murid-auth";
import Materi from "@/models/Materi";
import MateriMurid from "@/models/MateriMurid";

export async function GET(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const [catalog, saved] = await Promise.all([
      Materi.find({ status: "Published" }).sort({ createdAt: -1 }).lean(),
      MateriMurid.find({ studentId: murid.id }).lean(),
    ]);

    const savedMap = new Map(saved.map((item) => [item.materialId.toString(), item]));
    const data = catalog.map((item) => {
      const record = savedMap.get(item._id.toString());
      return {
        id: item._id.toString(),
        title: item.title,
        subject: item.subject,
        className: item.className,
        type: item.type,
        size: item.size,
        kind: item.kind,
        savedId: record ? record._id.toString() : null,
        status: record?.status || "Belum Dipelajari",
        note: record?.note || "",
        savedAt: record?.updatedAt || null,
      };
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("GET /api/murid/materi:", error);
    return NextResponse.json({ success: false, message: "Gagal memuat materi." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const murid = getMuridIdentity(request);
  if (!murid) {
    return NextResponse.json({ success: false, message: "Silakan masuk sebagai murid." }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await request.json();
    const materialId = String(body.materialId ?? "");
    if (!mongoose.Types.ObjectId.isValid(materialId)) {
      return NextResponse.json({ success: false, message: "Materi tidak valid." }, { status: 400 });
    }

    const material = await Materi.findOne({ _id: materialId, status: "Published" });
    if (!material) {
      return NextResponse.json({ success: false, message: "Materi tidak ditemukan atau belum dipublikasikan." }, { status: 404 });
    }

    if (await MateriMurid.findOne({ studentId: murid.id, materialId })) {
      return NextResponse.json({ success: false, message: "Materi sudah ada di koleksi Anda." }, { status: 409 });
    }

    const record = await MateriMurid.create({
      studentId: murid.id,
      materialId,
      status: "Belum Dipelajari",
      note: String(body.note ?? "").trim(),
    });

    return NextResponse.json(
      { success: true, message: "Materi berhasil disimpan.", data: { id: record._id.toString() } },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      return NextResponse.json({ success: false, message: "Materi sudah ada di koleksi Anda." }, { status: 409 });
    }
    console.error("POST /api/murid/materi:", error);
    return NextResponse.json({ success: false, message: "Gagal menyimpan materi." }, { status: 500 });
  }
}
