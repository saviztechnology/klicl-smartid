"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Position = {
  id: string;
  title: string;
};

type Unit = {
  id: string;
  name: string;
  positions: Position[];
};

type Department = {
  id: string;
  name: string;
  units: Unit[];
};

type Props = {
  departments: Department[];
};

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

const labelClass = "block text-sm font-medium text-slate-700";

export default function EmployeeForm({ departments }: Props) {
  const router = useRouter();

  const [form, setForm] = useState({
    employee_no: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    department_id: "",
    unit_id: "",
    position_id: "",
    phone: "",
    email: "",
    date_joined: "",
    employment_type: "permanent",
    employment_status: "active",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!["image/jpeg", "image/png"].includes(selectedFile.type)) {
      setError("Only JPG, JPEG and PNG passport photos are allowed.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Passport photo must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setPhoto(selectedFile);
    setPhotoPreview(URL.createObjectURL(selectedFile));
  }

  const selectedDepartment = departments.find(
    (department) => department.id === form.department_id,
  );

  const availableUnits = selectedDepartment?.units ?? [];

  const selectedUnit = availableUnits.find(
    (unit) => unit.id === form.unit_id,
  );

  const availablePositions = selectedUnit?.positions ?? [];

  function updateField(
    field: keyof typeof form,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (!photo) {
      setError("Passport photo is required before employee registration.");
      return;
    }

    if (!form.department_id || !form.unit_id || !form.position_id) {
      setError("Please select Department, Unit and Position.");
      return;
    }

    setSubmitting(true);

    try {
      const submission = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        submission.append(key, value);
      });

      if (photo) {
        submission.append("photo", photo);
      }

      const response = await fetch("/api/employees", {
        method: "POST",
        body: submission,
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to register employee.");
        return;
      }

      router.push("/employees");
      router.refresh();
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="font-semibold text-slate-900">
            Personal Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter the employee&apos;s personal details.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            Employee Number *
            <input
              required
              maxLength={50}
              value={form.employee_no}
              onChange={(event) =>
                updateField("employee_no", event.target.value)
              }
              className={inputClass}
              placeholder="e.g. KLICL/001"
            />
          </label>

          <label className={labelClass}>
            First Name *
            <input
              required
              maxLength={100}
              value={form.first_name}
              onChange={(event) =>
                updateField("first_name", event.target.value)
              }
              className={inputClass}
              placeholder="First name"
            />
          </label>

          <label className={labelClass}>
            Middle Name
            <input
              maxLength={100}
              value={form.middle_name}
              onChange={(event) =>
                updateField("middle_name", event.target.value)
              }
              className={inputClass}
              placeholder="Middle name"
            />
          </label>

          <label className={labelClass}>
            Last Name *
            <input
              required
              maxLength={100}
              value={form.last_name}
              onChange={(event) =>
                updateField("last_name", event.target.value)
              }
              className={inputClass}
              placeholder="Last name"
            />
          </label>

          <label className={labelClass}>
            Gender
            <select
              value={form.gender}
              onChange={(event) =>
                updateField("gender", event.target.value)
              }
              className={inputClass}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label className={labelClass}>
            Date of Birth
            <input
              type="date"
              value={form.date_of_birth}
              onChange={(event) =>
                updateField("date_of_birth", event.target.value)
              }
              className={inputClass}
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="font-semibold text-slate-900">
            Organizational Assignment
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select the employee&apos;s department, unit and position.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            Department *
            <select
              required
              value={form.department_id}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  department_id: event.target.value,
                  unit_id: "",
                  position_id: "",
                }))
              }
              className={inputClass}
            >
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Unit *
            <select
              required
              disabled={!form.department_id}
              value={form.unit_id}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  unit_id: event.target.value,
                  position_id: "",
                }))
              }
              className={inputClass}
            >
              <option value="">Select unit</option>
              {availableUnits.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Position *
            <select
              required
              disabled={!form.unit_id}
              value={form.position_id}
              onChange={(event) =>
                updateField("position_id", event.target.value)
              }
              className={inputClass}
            >
              <option value="">Select position</option>
              {availablePositions.map((position) => (
                <option key={position.id} value={position.id}>
                  {position.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="font-semibold text-slate-900">
            Employment Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Specify employment category and current status.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            Employment Type *
            <select
              required
              value={form.employment_type}
              onChange={(event) =>
                updateField("employment_type", event.target.value)
              }
              className={inputClass}
            >
              <option value="permanent">Permanent</option>
              <option value="contract">Contract</option>
              <option value="temporary">Temporary</option>
              <option value="casual">Casual</option>
              <option value="intern">Intern</option>
            </select>
          </label>

          <label className={labelClass}>
            Employment Status *
            <select
              required
              value={form.employment_status}
              onChange={(event) =>
                updateField("employment_status", event.target.value)
              }
              className={inputClass}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="terminated">Terminated</option>
            </select>
          </label>

          <label className={labelClass}>
            Date Joined
            <input
              type="date"
              value={form.date_joined}
              onChange={(event) =>
                updateField("date_joined", event.target.value)
              }
              className={inputClass}
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="font-semibold text-slate-900">
            Passport Size Photo
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload a clear portrait photo for the employee ID card.
          </p>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="flex h-48 w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-slate-300 bg-slate-50">
            {photoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreview}
                alt="Employee passport photo preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="px-3 text-center text-slate-400">
                <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-2xl">
                  <span aria-hidden="true">ðŸ‘¤</span>
                </div>
                <p className="text-xs">Photo preview</p>
              </div>
            )}
          </div>

          <div className="flex-1">
            <label className={labelClass}>
              Choose Passport Photo
              <input
                type="file"
                accept="image/jpeg,image/png" required
                onChange={handlePhotoChange}
                className="mt-2 block w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-3 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
              />
            </label>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Accepted formats: JPG, JPEG and PNG. Maximum size: 5 MB.
              Use a clear, front-facing portrait with a plain background.
            </p>

            {photo && (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="text-sm text-slate-600">
                  Selected: {photo.name}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPhoto(null);
                    setPhotoPreview("");
                  }}
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Remove photo
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="font-semibold text-slate-900">
            Contact Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Provide the employee&apos;s contact details.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Phone Number
            <input
              type="tel"
              maxLength={30}
              value={form.phone}
              onChange={(event) =>
                updateField("phone", event.target.value)
              }
              className={inputClass}
              placeholder="e.g. 07XXXXXXXX"
            />
          </label>

          <label className={labelClass}>
            Email Address
            <input
              type="email"
              maxLength={255}
              value={form.email}
              onChange={(event) =>
                updateField("email", event.target.value)
              }
              className={inputClass}
              placeholder="employee@example.com"
            />
          </label>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/employees")}
          disabled={submitting}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-[#142b4a] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1d3b62] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Registering..." : "Register Employee"}
        </button>
      </div>
    </form>
  );
}