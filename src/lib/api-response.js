import { NextResponse } from "next/server";

export function jsonOk(data, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message, status = 400, errors = null) {
  return NextResponse.json(
    { success: false, message, errors },
    { status }
  );
}
