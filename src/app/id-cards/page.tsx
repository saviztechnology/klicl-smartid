import { connection } from "next/server";
import AppShell from "@/components/app-shell";
import IDCardsClient from "./id-cards-client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";

export const instant = false;

export const metadata = {
  title: "ID Cards | KLICL SmartID",
};

export default async function IDCardsPage() {
  await connection();
  const session = await requireSession();

  const [
    cards,
    totalCards,
    draftCards,
    activeCards,
    employeesWithoutCards,
    departments,
  ] = await Promise.all([
    prisma.id_cards.findMany({
      include: {
        employees: {
          include: {
            departments: true,
            positions: {
              include: {
                units: true,
              },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.id_cards.count(),
    prisma.id_cards.count({ where: { card_status: "draft" } }),
    prisma.id_cards.count({ where: { card_status: "active" } }),
    prisma.employees.count({
      where: { id_cards: { none: {} } },
    }),
    prisma.departments.findMany({
      where: { is_active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const cardData = cards.map((card) => ({
    id: card.id,
    cardNumber: card.card_number,
    cardStatus: card.card_status,
    issueDate: card.issue_date.toISOString(),
    expiryDate: card.expiry_date?.toISOString() ?? null,
    employee: {
      id: card.employees.id,
      employeeNo: card.employees.employee_no,
      firstName: card.employees.first_name,
      middleName: card.employees.middle_name,
      lastName: card.employees.last_name,
      departmentName: card.employees.departments?.name ?? "Not assigned",
      unitName: card.employees.positions?.units?.name ?? "Not assigned",
      positionTitle: card.employees.positions?.title ?? "Not assigned",
    },
  }));

  const stats = [
    {
      label: "Total ID Cards",
      value: totalCards,
      note: "All registered cards",
    },
    {
      label: "Active Cards",
      value: activeCards,
      note: "Currently active",
    },
    {
      label: "Draft Cards",
      value: draftCards,
      note: "Pending processing",
    },
    {
      label: "Employees Without Cards",
      value: employeesWithoutCards,
      note: "Awaiting ID creation",
    },
  ];

  return (
    <AppShell
      active="id-cards"
      title="ID Cards"
      username={session.username}
    >
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 rounded-2xl bg-[#17243a] p-6 text-white shadow-sm sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d7ad78]">
              KLICL SmartID
            </p>
            <h1 className="mt-2 text-2xl font-bold">
              ID Card Management
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Manage employee identity cards, previews and printing.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-lg bg-[#c18b4c] px-5 py-3 text-sm font-semibold text-white opacity-60"
            title="Card creation will be enabled in the next stage"
          >
            + Create New ID Card
          </button>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>
              <p className="mt-3 text-3xl font-bold text-[#17243a]">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {stat.note}
              </p>
            </article>
          ))}
        </section>

        <IDCardsClient
          cards={cardData}
          departments={departments}
        />
      </div>
    </AppShell>
  );
}