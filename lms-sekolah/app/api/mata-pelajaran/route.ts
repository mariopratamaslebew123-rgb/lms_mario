import { NextRequest } from "next/server";
import { GET as getSubjects, POST as createSubject } from "../kepala-sekolah/mata-pelajaran/route";

export async function GET() {
  return getSubjects();
}

export async function POST(request: NextRequest) {
  return createSubject(request);
}
