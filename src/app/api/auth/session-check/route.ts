import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentSession } from "@/lib/session";

export async function GET() {
  const cookieStore = await cookies();
  const hasCookie = Boolean(cookieStore.get("smartid_session")?.value);
  const session = await getCurrentSession();

  return NextResponse.json({
    hasCookie,
    validSession: Boolean(session),
    authenticated: Boolean(hasCookie && session),
  });
}
