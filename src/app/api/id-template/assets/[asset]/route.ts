import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";

const ASSETS: Record<string, { file: string; contentType: string }> = {
  "klicl-logo.png": {
    file: "klicl-logo.png",
    contentType: "image/png",
  },
  "kilimanjaro-background.jpg": {
    file: "kilimanjaro-background.jpg",
    contentType: "image/jpeg",
  },
  "card-background-back.jpg": {
    file: "card-background-back.jpg",
    contentType: "image/jpeg",
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ asset: string }> }
) {
  const session = await getCurrentSession();

  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { asset } = await params;
  const selectedAsset = ASSETS[asset];

  if (!selectedAsset) {
    return NextResponse.json(
      { error: "Asset not found." },
      { status: 404 }
    );
  }

  try {
    const storageDirectory = path.resolve(
      "D:/KLICL_SmartID/storage/id-template"
    );

    const assetPath = path.join(storageDirectory, selectedAsset.file);
    const file = await readFile(assetPath);

    return new NextResponse(new Uint8Array(file), {
      status: 200,
      headers: {
        "Content-Type": selectedAsset.contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Template asset could not be loaded." },
      { status: 404 }
    );
  }
}