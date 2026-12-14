import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import AppShell from "@/components/app-shell";

export const instant = false;

type DepartmentsPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function DepartmentsPage({
  searchParams,
}: DepartmentsPageProps) {
  await connection();
  const session = await requireSession();

  const params = await searchParams;
  const query = (params.q ?? "").trim();

  const where = query
    ? {
        OR: [
          { name: { contains: query, mode: "insensitive" as const } },
          {
            department_code: {
              contains: query,
              mode: "insensitive" as const,
            },
          },
        ],
      }
    : {};

  const [
    departments,
    totalDepartments,
    activeDepartments,
    totalUnits,
    totalPositions,
  ] = await Promise.all([
    prisma.departments.findMany({
      where,
      include: {
        units: {
          orderBy: { name: "asc" },
          include: {
            _count: {
              select: { positions: true },
            },
          },
        },
        _count: {
          select: {
            units: true,
            positions: true,
            employees: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.departments.count(),
    prisma.departments.count({ where: { is_active: true } }),
    prisma.units.count(),
    prisma.positions.count(),
  ]);

  const stats = [
    {
      label: "Total departments",
      value: totalDepartments,
      description: "Registered KLICL departments",
      icon: "D",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Active departments",
      value: activeDepartments,
      description: "Currently active",
      icon: "A",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Organizational units",
      value: totalUnits,
      description: "Units across all departments",
      icon: "U",
      color: "bg-violet-50 text-violet-700",
    },
    {
      label: "Job positions",
      value: totalPositions,
      description: "Registered positions",
      icon: "P",
      color: "bg-orange-50 text-orange-700",
    },
  ];

  return (
    <AppShell
      active="departments"
      title="Organization Management"
      username={session.username}
    >
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#a16d35]">
              Organization / Departments
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Departments
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View KLICL departments and their organizational structure.
            </p>
          </div>

          <button
            type="button"
            disabled
            title="Department editing will be enabled after permissions are configured"
            className="cursor-not-allowed rounded-lg bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-500"
          >
            + Add Department
          </button>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 font-bold">
            i
          </span>
          <p>
            <span className="font-semibold">Read-only mode.</span>{" "}
            Department creation and editing will remain disabled until the
            required role permissions are configured.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                    {stat.value.toLocaleString()}
                  </p>
                </div>
                <div
                  className={`grid h-11 w-11 place-items-center rounded-xl text-sm font-bold ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {stat.description}
              </p>
            </article>
          ))}
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Department Directory
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Departments, units and their current position totals.
              </p>
            </div>

            <form
              action="/departments"
              method="GET"
              className="flex w-full gap-2 sm:max-w-md"
            >
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search department or code..."
                aria-label="Search departments"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#a16d35] focus:ring-2 focus:ring-[#a16d35]/15"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#17243a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#293b56]"
              >
                Search
              </button>
              {query ? (
                <a
                  href="/departments"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </a>
              ) : null}
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Code</th>
                  <th className="px-5 py-4 text-center">Units</th>
                  <th className="px-5 py-4 text-center">Positions</th>
                  <th className="px-5 py-4 text-center">Employees</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {departments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <p className="font-semibold text-slate-700">
                        No departments found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try another department name or code.
                      </p>
                    </td>
                  </tr>
                ) : (
                  departments.map((department) => (
                    <tr
                      key={department.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {department.name}
                        </p>

                        {department.description ? (
                          <p className="mt-1 max-w-sm text-xs text-slate-500">
                            {department.description}
                          </p>
                        ) : null}

                        {department.units.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {department.units.map((unit) => (
                              <span
                                key={unit.id}
                                title={`${unit._count.positions} positions`}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-600"
                              >
                                {unit.name}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </td>

                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                        {department.department_code}
                      </td>

                      <td className="px-5 py-4 text-center tabular-nums text-slate-700">
                        {department._count.units}
                      </td>

                      <td className="px-5 py-4 text-center tabular-nums text-slate-700">
                        {department._count.positions}
                      </td>

                      <td className="px-5 py-4 text-center tabular-nums text-slate-700">
                        {department._count.employees}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            department.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {department.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-4 text-xs text-slate-500 sm:flex-row">
            <span>
              {departments.length} department
              {departments.length === 1 ? "" : "s"} displayed
              {query ? ` for "${query}"` : ""}
            </span>
            <span className="font-medium">
              Department → Unit → Position
            </span>
          </div>
        </section>

        <footer className="flex flex-col justify-between gap-1 text-xs text-slate-400 sm:flex-row">
          <span>Kilimanjaro International Leather Industries Co. Ltd</span>
          <span>KLICL SmartID · Organization Management</span>
        </footer>
      </div>
    </AppShell>
  );
}