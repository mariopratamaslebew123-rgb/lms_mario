import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import Kelas from "@/models/Kelas";

export function getGuruIdentity(request: NextRequest): { id: string } | null {
  const token = request.cookies.get("token")?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;

  try {
    const payload = jwt.verify(token, secret);
    if (
      typeof payload === "string" ||
      payload.role !== "GURU" ||
      typeof payload.id !== "string" ||
      !mongoose.Types.ObjectId.isValid(payload.id)
    ) {
      return null;
    }

    return { id: payload.id };
  } catch {
    return null;
  }
}

export async function getGuruResourceFilter(id: string) {
  const classNames = await Kelas.find({ waliKelas: id }).distinct("namaKelas");
  return {
    $or: [
      { guruId: id },
      ...(classNames.length ? [{ guruId: { $exists: false }, className: { $in: classNames } }] : []),
    ],
  };
}
