"use client";

import { useMemo, useState } from "react";

type IDCard = {
  id: string;
  cardNumber: string;
  cardStatus: string;
  issueDate: string;
  expiryDate: string | null;
  employee: {
    id: string;
    employeeNo: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    departmentName: string;
    unitName: string;
    positionTitle: string;
  };
};

type Department = {
  id: string;
  name: string;
};

type Props = {
  cards: IDCard[];
  departments: Department[];
};

export default function IDCardsClient({ cards, departments }: Props) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(
    cards[0]?.id ?? null
  );

  const filteredCards = useMemo(() => {
    const term = search.trim().toLowerCase();

    return cards.filter((card) => {
      const employee = card.employee;
      const fullName = [
        employee.firstName,
        employee.middleName,
        employee.lastName,
      ].filter(Boolean).join(" ").toLowerCase();

      const matchesSearch =
        !term ||
        fullName.includes(term) ||
        employee.employeeNo.toLowerCase().includes(term) ||
        card.cardNumber.toLowerCase().includes(term);

      const matchesDepartment =
        department === "all" || employee.departmentName === department;

      const matchesStatus =
        status === "all" || card.cardStatus.toLowerCase() === status;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [cards, search, department, status]);

  const previewCard =
    cards.find((card) => card.id === previewId) ?? filteredCards[0] ?? null;

  const allVisibleSelected =
    filteredCards.length > 0 &&
    filteredCards.every((card) => selectedIds.includes(card.id));

  function toggleCard(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredCards.map((card) => card.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(new Set([...current, ...filteredCards.map((card) => card.id)]))
      );
    }
  }

  function formatDate(value: string | null) {
    if (!value) return "Not set";

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  }

  function initials(firstName: string, lastName: string) {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  function statusStyle(value: string) {
    switch (value.toLowerCase()) {
      case "active":
        return "bg-emerald-50 text-emerald-700";
      case "draft":
        return "bg-amber-50 text-amber-700";
      case "expired":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#17243a]">Employee ID Cards</h2>
            <p className="mt-1 text-sm text-slate-500">
              Search, select and preview employee identity cards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-medium text-slate-500">
              {selectedIds.length} selected
            </span>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="PDF export will be enabled in the export stage"
            >
              Export Selected
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              className="rounded-lg bg-[#17243a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#293b56] disabled:cursor-not-allowed disabled:opacity-40"
              title="Printing will be enabled in the print stage"
            >
              Print Selected
            </button>
          </div>
        </div>

        <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-3">
          <div>
            <label htmlFor="id-search" className="mb-1.5 block text-xs font-semibold text-slate-500">
              Search employee
            </label>
            <input
              id="id-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, employee number or card number..."
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#c18b4c] focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div>
            <label htmlFor="id-department" className="mb-1.5 block text-xs font-semibold text-slate-500">
              Department
            </label>
            <select
              id="id-department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c18b4c]"
            >
              <option value="all">All Departments</option>
              {departments.map((item) => (
                <option key={item.id} value={item.name}>{item.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="id-status" className="mb-1.5 block text-xs font-semibold text-slate-500">
              Card status
            </label>
            <select
              id="id-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c18b4c]"
            >
              <option value="all">All Card Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleAll}
              disabled={filteredCards.length === 0}
              className="h-4 w-4 rounded border-slate-300 accent-[#b17b3d]"
            />
            Select all visible cards
          </label>
          <p className="text-xs text-slate-400">
            Showing {filteredCards.length} of {cards.length} cards
          </p>
        </div>

        {filteredCards.length > 0 ? (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCards.map((card) => {
              const employee = card.employee;
              const fullName = [
                employee.firstName,
                employee.middleName,
                employee.lastName,
              ].filter(Boolean).join(" ");

              const isSelected = selectedIds.includes(card.id);
              const isPreview = previewCard?.id === card.id;

              return (
                <article
                  key={card.id}
                  className={`rounded-xl border p-4 transition ${
                    isPreview
                      ? "border-[#c18b4c] ring-1 ring-[#c18b4c]/30"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleCard(card.id)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#b17b3d]"
                      />
                      <span className="text-xs text-slate-400">Select</span>
                    </label>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(card.cardStatus)}`}>
                      {card.cardStatus}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-lg font-bold text-[#17243a]">
                      {initials(employee.firstName, employee.lastName)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-[#17243a]">{fullName}</h3>
                      <p className="mt-1 text-xs text-slate-500">{employee.employeeNo}</p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                    <p className="truncate text-slate-600">
                      <span className="text-slate-400">Department:</span>{" "}
                      {employee.departmentName}
                    </p>
                    <p className="truncate text-slate-600">
                      <span className="text-slate-400">Position:</span>{" "}
                      {employee.positionTitle}
                    </p>
                    <p className="truncate text-slate-600">
                      <span className="text-slate-400">Card No:</span>{" "}
                      {card.cardNumber}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewId(card.id)}
                    className="mt-4 w-full rounded-lg bg-[#17243a] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#293b56]"
                  >
                    Preview ID Card
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-xl font-bold text-slate-400">
              ID
            </div>
            <h3 className="mt-4 font-bold text-[#17243a]">
              {cards.length === 0 ? "No ID cards have been created yet" : "No matching ID cards"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {cards.length === 0
                ? "ID cards will appear here after employee records and card designs have been created."
                : "Try changing your search or filters to find an ID card."}
            </p>
            {(search || department !== "all" || status !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDepartment("all");
                  setStatus("all");
                }}
                className="mt-4 text-sm font-semibold text-[#9b6a32] hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[#17243a]">ID Card Preview</h2>
            <p className="mt-1 text-xs text-slate-500">
              {previewCard ? "Selected employee identity card" : "Preview will appear when ID cards are available"}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">85.60 × 53.98 mm</span>
        </div>

        {previewCard ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="flex min-h-64 items-center justify-center rounded-xl bg-slate-100 p-5">
              <div className="w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <div className="flex items-center justify-between bg-[#17243a] px-5 py-3 text-white">
                  <div>
                    <p className="text-sm font-bold tracking-wide">KLICL</p>
                    <p className="text-[9px] uppercase tracking-[0.18em] text-slate-300">Employee Identity Card</p>
                  </div>
                  <span className="text-xs font-bold text-[#d7ad78]">SMARTID</span>
                </div>
                <div className="flex gap-4 p-5">
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-2xl font-bold text-[#17243a]">
                    {initials(previewCard.employee.firstName, previewCard.employee.lastName)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-[#17243a]">
                      {[
                        previewCard.employee.firstName,
                        previewCard.employee.middleName,
                        previewCard.employee.lastName,
                      ].filter(Boolean).join(" ")}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{previewCard.employee.positionTitle}</p>
                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      ID: {previewCard.employee.employeeNo}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{previewCard.employee.departmentName}</p>
                  </div>
                </div>
                <div className="flex justify-between border-t border-slate-200 px-5 py-3 text-[10px] text-slate-500">
                  <span>Card No: {previewCard.cardNumber}</span>
                  <span>Valid: {formatDate(previewCard.expiryDate)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#17243a]">Card Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Employee Number</p>
                  <p className="font-semibold text-slate-700">{previewCard.employee.employeeNo}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Department / Unit</p>
                  <p className="font-semibold text-slate-700">{previewCard.employee.departmentName}</p>
                  <p className="text-xs text-slate-500">{previewCard.employee.unitName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Issue Date</p>
                  <p className="font-semibold text-slate-700">{formatDate(previewCard.issueDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Expiry Date</p>
                  <p className="font-semibold text-slate-700">{formatDate(previewCard.expiryDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Card Status</p>
                  <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(previewCard.cardStatus)}`}>
                    {previewCard.cardStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex aspect-[1.586/1] max-h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center">
            <div className="text-xl font-bold tracking-wide text-[#17243a]">KLICL</div>
            <div className="mt-3 h-12 w-12 rounded-full bg-slate-200" />
            <p className="mt-3 text-sm font-semibold text-slate-500">No card selected</p>
            <p className="mt-1 text-xs text-slate-400">Your ID card preview will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}