import type { Metadata } from "next";
import { connection } from "next/server";
import AppShell from "@/components/app-shell";
import IDDesignerClient from "./id-designer-client";
import { requireSession } from "@/lib/require-session";

export const instant = false;

export const metadata: Metadata = {
  title: "ID Designer | KLICL SmartID",
  description: "KLICL official employee identity card designer.",
};

export default async function IDDesignerPage() {
  await connection();
  await requireSession();

  return (
    <AppShell active="id-designer" title="ID Designer">
      <IDDesignerClient />
    </AppShell>
  );
}