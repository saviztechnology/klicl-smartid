import Link from "next/link";
import type { ReactNode } from "react";

type AppShellProps = {
  active: "dashboard" | "employees" | "departments" | "positions" | "id-cards" | "id-designer";
  title: string;
  children: ReactNode;
  username?: string;
};

const navigation = [
  { key: "dashboard", label: "Dashboard", href: "/" },
  { key: "employees", label: "Employees", href: "/employees" },
  { key: "departments", label: "Departments", href: "/departments" },
  { key: "positions", label: "Positions", href: "/positions" },
  { key: "id-cards", label: "ID Cards", href: "/id-cards" },
  { key: "id-designer", label: "ID Designer", href: "/id-designer" },
] as const;

export default function AppShell({
  active,
  title,
  children,
  username = "SmartID User",
}: AppShellProps) {
  const initials = username
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-[#17243a] text-white md:flex">
          <div className="border-b border-white/10 px-6 py-7">
            <div className="text-2xl font-bold tracking-wide">
              KLICL <span className="text-[#c18b4c]">SmartID</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Employee Identity Management
            </p>
          </div>

          <div className="flex-1 px-4 py-6">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Main Menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = active === item.key;

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center rounded-lg border-l-[3px] px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "border-[#c18b4c] bg-[#293b56] text-white"
                        : "border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              ID Management
            </p>

            <div className="space-y-1">
              <Link
                href="/id-designer"
                aria-current={active === "id-designer" ? "page" : undefined}
                className={`flex items-center rounded-lg border-l-[3px] px-4 py-3 text-sm font-medium transition ${
                  active === "id-designer"
                    ? "border-[#c18b4c] bg-[#293b56] text-white"
                    : "border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                ID Designer
              </Link>
              <div className="flex items-center justify-between rounded-lg px-4 py-3 text-sm text-slate-400">
                <span>ID Card Reports</span>
                <span className="text-[10px]">Soon</span>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 px-6 py-5">
            <p className="text-xs text-slate-300">
              Kilimanjaro International
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Leather Industries Co. Ltd
            </p>
            <p className="mt-4 text-[10px] text-slate-500">
              SmartID System
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
            <div className="flex min-h-[82px] items-center justify-between gap-4 px-5 py-4 md:px-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a16d35]">
                  KLICL SmartID
                </p>
                <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  {title}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold text-slate-800">
                    {username}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Internal Management Portal
                  </p>
                </div>
                <div className="grid h-10 w-10 place-items-center rounded-full border border-[#ead9c2] bg-[#f5eadb] text-xs font-bold text-[#865a2c]">
                  {initials || "U"}
                </div>
              </div>
            </div>

            <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
              {navigation.map((item) => {
                const isActive = active === item.key;

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                      isActive
                        ? "bg-[#17243a] text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          <main className="w-full flex-1">
            <div className="mx-auto w-full max-w-[1500px] p-5 md:p-8">
              {children}
            </div>
          </main>

          <footer className="border-t border-slate-200 bg-white px-5 py-4 text-center text-[11px] text-slate-500 md:px-8">
            KLICL SmartID Employee Identity Management System
          </footer>
        </div>
      </div>
    </div>
  );
}