import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";

export async function requireSession() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}