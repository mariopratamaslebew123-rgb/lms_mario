import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import type { NextRequest } from "next/server";

type MuridIdentity = {
  id: string;
  name: string;
  email: string;
  role: "MURID";
};

export function getMuridIdentity(request: NextRequest): MuridIdentity | null {
  const token = request.cookies.get("token")?.value;
  const secret = process.env.JWT_SECRET;
  if (!token) return null;
  if (!secret) throw new Error("JWT_SECRET belum ditemukan.");

  try {
    const payload = jwt.verify(token, secret);
    if (
      typeof payload === "string" ||
      payload.role !== "MURID" ||
      typeof payload.id !== "string" ||
      !mongoose.Types.ObjectId.isValid(payload.id)
    ) {
      return null;
    }

    return {
      id: payload.id,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : "",
      role: "MURID",
    };
  } catch {
    return null;
  }
}
