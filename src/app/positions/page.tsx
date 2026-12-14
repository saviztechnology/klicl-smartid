import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import AppShell from "@/components/app-shell";

export const instant = false;

type PositionsPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function PositionsPage({
  searchParams,
}: PositionsPageProps) {
  await connection();
  const session = await requireSession();

  const params = await searchParams;
  const query = (params.q ?? "").trim();

  const where = query
    ? {
        OR: [
          { title: { contains: query, mode: "insensitive" as const } },
          { position_code: { contains: query, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [positions, totalPositions, activePositions, departments, units] =
    await Promise.all([
      prisma.positions.findMany({
        where,
        include: {
          departments: true,
          units: true,
          _count: { select: { employees: true } },
        },
        orderBy: { title: "asc" },
      }),
      prisma.positions.count(),
      prisma.positions.count({ where: { is_active: true } }),
      prisma.departments.count(),
      prisma.units.count(),
    ]);

  const stats = [
    {
      label: "Total positions",
      value: totalPositions,
      description: "Registered job positions",
      icon: "P",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Active positions",
      value: activePositions,
      description: "Currently active",
      icon: "A",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Departments",
      value: departments,
      description: "Organizational departments",
      icon: "D",
      color: "bg-violet-50 text-violet-700",
    },
    {
      label: "Units",
      value: units,
      description: "Organizational units",
      icon: "U",
      color: "bg-orange-50 text-orange-700",
    },
  ];

  return (
    <AppShell
      active="positions"
      title="Position Management"
      username={session.username}
    >
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#a16d35]">
              Organization / Positions
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Job Positions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Positions linked to their respective KLICL departments and units.
            </p>
          </div>

          <button
            type="button"
            disabled
            title="Position editing will be enabled after permissions are configured"
            className="cursor-not-allowed rounded-lg bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-500"
          >
            + Add Position
          </button>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 font-bold">
            i
          </span>
          <p>
            <span className="font-semibold">Read-only mode.</span>{" "}
            Position records are currently displayed without editing.
            Editing will be enabled after the required role permissions are configured.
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
                Position Directory
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Each position is connected to its department and unit.
              </p>
            </div>

            <form
              action="/positions"
              method="GET"
              className="flex w-full gap-2 sm:max-w-md"
            >
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search position or code..."
                aria-label="Search positions"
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
                  href="/positions"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </a>
              ) : null}
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Position</th>
                  <th className="px-5 py-4">Position Code</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Unit</th>
                  <th className="px-5 py-4 text-center">Employees</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {positions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <p className="font-semibold text-slate-700">
                        No positions found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try another position name or code.
                      </p>
                    </td>
                  </tr>
                ) : (
                  positions.map((position) => (
                    <tr
                      key={position.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {position.title}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                        {position.position_code}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {position.departments?.name ?? "Not assigned"}
                      </td>

                      <td className="px-5 py-4 text-slate-700">
                        {position.units?.name ?? "Not assigned"}
                      </td>

                      <td className="px-5 py-4 text-center tabular-nums text-slate-700">
                        {position._count.employees}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            position.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {position.is_active ? "Active" : "Inactive"}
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
              {positions.length} position
              {positions.length === 1 ? "" : "s"} displayed
              {query ? ` for "${query}"` : ""}
            </span>
            <span className="font-medium">
              Department → Unit → Position
            </span>
          </div>
        </section>

        <footer className="flex flex-col justify-between gap-1 text-xs text-slate-400 sm:flex-row">
          <span>Kilimanjaro International Leather Industries Co. Ltd</span>
          <span>KLICL SmartID · Position Management</span>
        </footer>
      </div>
    </AppShell>
  );
}