import { NextRequest } from "next/server";
import {
  PUT as updateSubject,
  DELETE as deleteSubject,
} from "../../kepala-sekolah/mata-pelajaran/[id]/route";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: RouteContext) {
  return updateSubject(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return deleteSubject(request, context);
}
