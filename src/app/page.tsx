import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import AppShell from "@/components/app-shell";

export const instant = false;

function StatCard({
  label,
  value,
  description,
  accent,
}: {
  label: string;
  value: number;
  description: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={`h-2.5 w-2.5 rounded-full ${accent}`} />
      </div>
      <p className="text-3xl font-bold tracking-tight text-slate-900">
        {value.toLocaleString("en-US")}
      </p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default async function DashboardPage() {
  await connection();
  const session = await requireSession();

  const [
    totalEmployees,
    activeEmployees,
    totalDepartments,
    totalUnits,
    totalPositions,
    totalCards,
    cardStatuses,
    recentEmployees,
  ] = await Promise.all([
    prisma.employees.count(),
    prisma.employees.count({
      where: { employment_status: "active" },
    }),
    prisma.departments.count({ where: { is_active: true } }),
    prisma.units.count({ where: { is_active: true } }),
    prisma.positions.count({ where: { is_active: true } }),
    prisma.id_cards.count(),
    prisma.id_cards.groupBy({
      by: ["card_status"],
      _count: { _all: true },
    }),
    prisma.employees.findMany({
      include: {
        departments: true,
        positions: true,
      },
      orderBy: { created_at: "desc" },
      take: 6,
    }),
  ]);

  const statusCounts = new Map(
    cardStatuses.map((item) => [
      item.card_status,
      item._count._all,
    ]),
  );

  const otherEmployees = totalEmployees - activeEmployees;

  return (
    <AppShell
      active="dashboard"
      title="Dashboard"
      username={session.username}
    >
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#17243a] via-[#20344f] to-[#34445b] p-7 text-white shadow-md md:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-[#c18b4c]/10 blur-2xl" />

          <div className="relative">
            <p className="text-sm font-semibold text-[#e2b879]">
              Welcome to KLICL SmartID
            </p>
            <h2 className="mt-3 text-2xl font-bold md:text-3xl">
              Employee Identity Management
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Manage employee records, organizational structure and
              identification cards from one central system.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/employees"
                className="rounded-lg bg-[#bd8744] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a87538]"
              >
                View Employees
              </Link>
              <Link
                href="/departments"
                className="rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                View Departments
              </Link>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Organization Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Live figures from the SmartID database
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Employees"
              value={totalEmployees}
              description="All registered employees"
              accent="bg-blue-600"
            />
            <StatCard
              label="Active Employees"
              value={activeEmployees}
              description="Currently active employee records"
              accent="bg-emerald-500"
            />
            <StatCard
              label="Departments"
              value={totalDepartments}
              description="Active departments"
              accent="bg-[#bd8744]"
            />
            <StatCard
              label="Organizational Units"
              value={totalUnits}
              description="Active units"
              accent="bg-violet-500"
            />
            <StatCard
              label="Positions"
              value={totalPositions}
              description="Active job positions"
              accent="bg-cyan-600"
            />
            <StatCard
              label="ID Cards"
              value={totalCards}
              description="All registered ID cards"
              accent="bg-rose-500"
            />
            <StatCard
              label="Other Employee Status"
              value={otherEmployees}
              description="Inactive or other employment statuses"
              accent="bg-slate-500"
            />
            <StatCard
              label="Draft ID Cards"
              value={statusCounts.get("draft") ?? 0}
              description="Cards currently in draft status"
              accent="bg-orange-500"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recently Added Employees
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Latest employee records in the database
                </p>
              </div>
              <Link
                href="/employees"
                className="text-sm font-semibold text-[#a16d35] hover:text-[#805328]"
              >
                View all employees
              </Link>
            </div>

            {recentEmployees.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-xl text-slate-400">
                  +
                </div>
                <p className="font-semibold text-slate-700">
                  No employees registered yet
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Employee records will appear here after registration.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Employee</th>
                      <th className="px-5 py-4 font-semibold">Department</th>
                      <th className="px-5 py-4 font-semibold">Position</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentEmployees.map((employee) => {
                      const fullName = [
                        employee.first_name,
                        employee.middle_name,
                        employee.last_name,
                      ]
                        .filter(Boolean)
                        .join(" ");

                      const isActive =
                        employee.employment_status === "active";

                      return (
                        <tr
                          key={employee.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="whitespace-nowrap px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {fullName}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {employee.employee_no}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {employee.departments?.name ?? "Not assigned"}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {employee.positions?.title ?? "Not assigned"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {employee.employment_status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">ID Card Status</h2>
            <p className="mt-1 text-xs text-slate-500">
              Current card records by status
            </p>

            {cardStatuses.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-xl text-slate-400">
                  ID
                </div>
                <p className="text-sm font-medium text-slate-600">
                  No ID cards created
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Card statistics will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {cardStatuses.map((item) => (
                  <div key={item.card_status}>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="capitalize text-slate-600">
                        {item.card_status.replaceAll("_", " ")}
                      </span>
                      <span className="font-bold text-slate-900">
                        {item._count._all}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#bd8744]"
                        style={{
                          width: `${
                            totalCards > 0
                              ? (item._count._all / totalCards) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-7 border-t border-slate-100 pt-5">
              <p className="text-xs leading-5 text-slate-500">
                Employee records and ID card information are retrieved
                directly from the SmartID database.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}