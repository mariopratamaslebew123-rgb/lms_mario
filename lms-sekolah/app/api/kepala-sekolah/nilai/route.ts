import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoodb";
import Nilai from "@/models/Nilai";

export async function GET() {
  await connectDB();
  const data = await Nilai.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: data.map((item) => ({ ...item, id: item._id.toString() })) });
}

export async function POST(request: Request) {
  await connectDB();
  const body = await request.json();
  if (!String(body.name ?? "").trim() || !String(body.nim ?? "").trim() || !String(body.subject ?? "").trim()) {
    return NextResponse.json({ success: false, message: "Nama, NIS/NIM, dan mata pelajaran wajib diisi." }, { status: 400 });
  }
  const data = await Nilai.create({
    name: String(body.name).trim(),
    nim: String(body.nim).trim(),
    subject: String(body.subject).trim(),
    className: String(body.className ?? "").trim(),
    assessment: Number(body.assessment ?? 0),
    task: Number(body.task ?? 0),
    final: Number(body.final ?? 0),
    status: body.status === "Lulus" ? "Lulus" : "Remedial",
  });
  return NextResponse.json({ success: true, message: "Nilai berhasil ditambahkan.", data }, { status: 201 });
}
