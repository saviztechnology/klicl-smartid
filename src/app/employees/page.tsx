import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import AppShell from "@/components/app-shell";

export const instant = false;

type EmployeePageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function EmployeesPage({
  searchParams,
}: EmployeePageProps) {
  await connection();
  const session = await requireSession();

  const params = await searchParams;
  const query = (params.q ?? "").trim();

  const where = query
    ? {
        OR: [
          { employee_no: { contains: query, mode: "insensitive" as const } },
          { first_name: { contains: query, mode: "insensitive" as const } },
          { middle_name: { contains: query, mode: "insensitive" as const } },
          { last_name: { contains: query, mode: "insensitive" as const } },
          { phone: { contains: query, mode: "insensitive" as const } },
          { email: { contains: query, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [employees, totalEmployees, activeEmployees, departments, positions] =
    await Promise.all([
      prisma.employees.findMany({
        where,
        include: {
          departments: true,
          positions: true,
        },
        orderBy: [{ created_at: "desc" }],
        take: 100,
      }),
      prisma.employees.count(),
      prisma.employees.count({ where: { employment_status: "active" } }),
      prisma.departments.count({ where: { is_active: true } }),
      prisma.positions.count({ where: { is_active: true } }),
    ]);

  const formatName = (employee: (typeof employees)[number]) =>
    [employee.first_name, employee.middle_name, employee.last_name]
      .filter(Boolean)
      .join(" ");

  const statusStyles: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-700",
    inactive: "bg-slate-100 text-slate-600",
    suspended: "bg-amber-50 text-amber-700",
    terminated: "bg-rose-50 text-rose-700",
    retired: "bg-blue-50 text-blue-700",
  };

  const stats = [
    {
      label: "Total Employees",
      value: totalEmployees,
      description: "Registered employee records",
      color: "bg-blue-600",
    },
    {
      label: "Active Employees",
      value: activeEmployees,
      description: "Currently active",
      color: "bg-emerald-500",
    },
    {
      label: "Departments",
      value: departments,
      description: "Active departments",
      color: "bg-violet-500",
    },
    {
      label: "Job Positions",
      value: positions,
      description: "Active positions",
      color: "bg-amber-500",
    },
  ];

  return (
    <AppShell
      active="employees"
      title="Employee Management"
      username={session.username}
    >
      <div className="space-y-7">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#a16d35]">
              Human Resources
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Employee Directory
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Manage and review KLICL employee records.
            </p>
          </div>

          <button
            type="button"
            disabled
            title="Employee registration will be enabled in the next stage"
            className="cursor-not-allowed rounded-lg bg-slate-300 px-5 py-3 text-sm font-semibold text-slate-600"
          >
            + Add Employee
          </button>
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-4 text-sm text-blue-800">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 font-bold">
            i
          </span>
          <p className="leading-6">
            Read-only preview. Employee creation and editing will be enabled
            after user authentication and role permissions are configured.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {stat.label}
                </span>
                <span className={`h-2.5 w-2.5 rounded-full ${stat.color}`} />
              </div>
              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {stat.value.toLocaleString("en-US")}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
            </article>
          ))}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5">
            <div>
              <h2 className="font-bold text-slate-900">All Employees</h2>
              <p className="mt-1 text-xs text-slate-500">
                Showing up to 100 records from the employee database.
              </p>
            </div>

            <form
              className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
              action="/employees"
              method="GET"
            >
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search name, employee no..."
                aria-label="Search employees"
                className="min-w-0 rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#bd8744] focus:ring-2 focus:ring-[#bd8744]/20 sm:w-72"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#17243a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#293b56]"
              >
                Search
              </button>
              {query && (
                <Link
                  href="/employees"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </Link>
              )}
            </form>
          </div>

          {employees.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl font-semibold text-slate-400">
                ID
              </div>
              <p className="font-semibold text-slate-700">
                {query
                  ? "No matching employees"
                  : "No employees registered yet"}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {query
                  ? "Try another employee name or number."
                  : "Employee records will appear here after registration."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Employee</th>
                    <th className="px-5 py-4 font-semibold">Employee No.</th>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Position</th>
                    <th className="px-5 py-4 font-semibold">Phone</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((employee) => {
                    const fullName = formatName(employee);
                    const initials = [
                      employee.first_name.charAt(0),
                      employee.last_name.charAt(0),
                    ].join("");

                    return (
                      <tr
                        key={employee.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f5eadb] text-xs font-bold text-[#865a2c]">
                              {initials}
                            </div>
                            <span className="font-semibold text-slate-800">
                              {fullName}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                          {employee.employee_no}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {employee.departments?.name ?? "Not assigned"}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {employee.positions?.title ?? "Not assigned"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {employee.phone ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[employee.employment_status] ??
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {employee.employment_status.replaceAll("_", " ")}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
            Displaying {employees.length} of up to 100 matching records.
          </div>
        </section>
      </div>
    </AppShell>
  );
}