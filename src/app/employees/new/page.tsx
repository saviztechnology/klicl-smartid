import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import AppShell from "@/components/app-shell";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import EmployeeForm from "./employee-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Register Employee | KLICL SmartID",
};

export default async function NewEmployeePage() {
  await connection();
  await requireSession();

  const departments = await prisma.departments.findMany({
    where: {
      is_active: true,
    },
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      units: {
        where: {
          is_active: true,
        },
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          positions: {
            where: {
              is_active: true,
            },
            orderBy: {
              title: "asc",
            },
            select: {
              id: true,
              title: true,
            },
          },
        },
      },
    },
  });

  return (
    <AppShell active="employees" title="Register Employee">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700">
              Employee Management
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Register New Employee
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add an employee to the KLICL SmartID database.
            </p>
          </div>

          <Link
            href="/employees"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back to Employees
          </Link>
        </div>

        {departments.length === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
            No active departments are available. Activate or create a
            department before registering employees.
          </div>
        ) : (
          <EmployeeForm departments={departments} />
        )}
      </div>
    </AppShell>
  );
}