import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    const [employees, departments, positions] = await Promise.all([
      prisma.employees.count(),
      prisma.departments.count(),
      prisma.positions.count(),
    ]);

    return NextResponse.json({
      status: "connected",
      database: "klicl_smartid",
      counts: {
        employees,
        departments,
        positions,
      },
    });
  } catch (error) {
    console.error("SmartID database health check failed:", error);

    return NextResponse.json(
      {
        status: "error",
        message: "Database connection failed.",
      },
      { status: 500 }
    );
  }
}