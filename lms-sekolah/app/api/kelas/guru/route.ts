
import { NextResponse } from "next/server";
import  {connectDB} from "@/lib/mongoodb";
import User from "@/models/User";

export async function GET() {
  try {
    await connectDB();

    const guru = await User.find({
      role: "GURU",
    })
      .select("name email")
      .sort({ name: 1 })
      .lean();

    const data = guru.map((g) => ({
      id: g._id.toString(),
      _id: g._id.toString(),
      name: g.name,
      email: g.email,
    }));

    return NextResponse.json({
      success: true,
      guru: data,
      data,
    });

  } catch (error) {
    console.error("GET GURU ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil daftar guru",
      },
      { status: 500 }
    );
  }
}
