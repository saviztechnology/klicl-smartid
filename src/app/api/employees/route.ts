import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";


const ALLOWED_ROLES = ["super_admin", "hr_admin", "hr_officer"];

const EMPLOYMENT_TYPES = [
  "permanent",
  "contract",
  "temporary",
  "casual",
  "intern",
];

const EMPLOYMENT_STATUSES = [
  "active",
  "inactive",
  "suspended",
  "terminated",
];

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const PHOTO_DIRECTORY = path.resolve(
  process.cwd(),
  "..",
  "storage",
  "employees",
);

function textValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function optionalText(value: unknown): string | null {
  const valueText = textValue(value);
  return valueText || null;
}

function formText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function validDate(value: unknown): Date | null | undefined {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return undefined;
  }

  return date;
}

export async function POST(request: NextRequest) {
  let savedPhotoAbsolutePath: string | null = null;

  try {
    const origin = request.headers.get("origin");

    if (origin && origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 },
      );
    }

    const session = await getCurrentSession();

    if (!session) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    if (!session.roles.some((role) => ALLOWED_ROLES.includes(role))) {
      return NextResponse.json(
        { error: "You are not authorized to register employees." },
        { status: 403 },
      );
    }

    const formData = await request.formData();

    const employeeNo = formText(formData, "employee_no");
    const firstName = formText(formData, "first_name");
    const middleName = optionalText(formText(formData, "middle_name"));
    const lastName = formText(formData, "last_name");
    const gender = optionalText(formText(formData, "gender"));
    const departmentId = formText(formData, "department_id");
    const unitId = formText(formData, "unit_id");
    const positionId = formText(formData, "position_id");
    const phone = optionalText(formText(formData, "phone"));
    const email = optionalText(formText(formData, "email"))?.toLowerCase() ?? null;
    const dateOfBirth = validDate(formText(formData, "date_of_birth"));
    const dateJoined = validDate(formText(formData, "date_joined"));
    const employmentType =
      formText(formData, "employment_type") || "permanent";
    const employmentStatus =
      formText(formData, "employment_status") || "active";

    const photoEntry = formData.get("photo");

    if (photoEntry !== null && typeof photoEntry === "string" && photoEntry.trim()) {
      return NextResponse.json(
        { error: "Invalid photo upload." },
        { status: 400 },
      );
    }

    const photo =
      photoEntry !== null && typeof photoEntry !== "string" && photoEntry.size > 0
        ? photoEntry
        : null;

    if (!photo) {
      return NextResponse.json(
        { error: "Passport photo is required for employee registration." },
        { status: 400 },
      );
    }

    if (!employeeNo || !firstName || !lastName) {
      return NextResponse.json(
        { error: "Employee number, first name and last name are required." },
        { status: 400 },
      );
    }

    if (
      employeeNo.length > 50 ||
      firstName.length > 100 ||
      (middleName && middleName.length > 100) ||
      lastName.length > 100 ||
      (gender && gender.length > 20) ||
      (phone && phone.length > 30) ||
      (email && email.length > 255)
    ) {
      return NextResponse.json(
        { error: "One or more fields exceed the allowed length." },
        { status: 400 },
      );
    }

    if (!departmentId || !unitId || !positionId) {
      return NextResponse.json(
        { error: "Department, unit and position are required." },
        { status: 400 },
      );
    }

    if (dateOfBirth === undefined || dateJoined === undefined) {
      return NextResponse.json(
        { error: "Please provide valid dates." },
        { status: 400 },
      );
    }

    if (!EMPLOYMENT_TYPES.includes(employmentType)) {
      return NextResponse.json(
        { error: "Invalid employment type." },
        { status: 400 },
      );
    }

    if (!EMPLOYMENT_STATUSES.includes(employmentStatus)) {
      return NextResponse.json(
        { error: "Invalid employment status." },
        { status: 400 },
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    let photoBytes: Buffer | null = null;
    let photoExtension: string | null = null;

    if (photo) {
      if (photo.size > MAX_PHOTO_SIZE) {
        return NextResponse.json(
          { error: "Photo must not exceed 5 MB." },
          { status: 400 },
        );
      }

      if (photo.type !== "image/jpeg" && photo.type !== "image/png") {
        return NextResponse.json(
          { error: "Only JPG and PNG photos are accepted." },
          { status: 400 },
        );
      }

      photoBytes = Buffer.from(await photo.arrayBuffer());

      const isJpeg =
        photoBytes.length >= 3 &&
        photoBytes[0] === 0xff &&
        photoBytes[1] === 0xd8 &&
        photoBytes[2] === 0xff;

      const isPng =
        photoBytes.length >= 8 &&
        photoBytes.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        );

      if (
        (photo.type === "image/jpeg" && !isJpeg) ||
        (photo.type === "image/png" && !isPng)
      ) {
        return NextResponse.json(
          { error: "The uploaded file is not a valid JPG or PNG image." },
          { status: 400 },
        );
      }

      photoExtension = isJpeg ? ".jpg" : ".png";
    }

    const [department, unit, position] = await Promise.all([
      prisma.departments.findFirst({
        where: { id: departmentId, is_active: true },
        select: { id: true },
      }),
      prisma.units.findFirst({
        where: {
          id: unitId,
          department_id: departmentId,
          is_active: true,
        },
        select: { id: true },
      }),
      prisma.positions.findFirst({
        where: {
          id: positionId,
          unit_id: unitId,
          department_id: departmentId,
          is_active: true,
        },
        select: { id: true },
      }),
    ]);

    if (!department || !unit || !position) {
      return NextResponse.json(
        {
          error:
            "The selected department, unit or position is invalid or inactive.",
        },
        { status: 400 },
      );
    }

    const existingEmployee = await prisma.employees.findUnique({
      where: { employee_no: employeeNo },
      select: { id: true },
    });

    if (existingEmployee) {
      return NextResponse.json(
        { error: "This employee number is already registered." },
        { status: 409 },
      );
    }

    let profilePhotoPath: string | null = null;

    if (photoBytes && photoExtension) {
      const fileName = `${randomUUID()}${photoExtension}`;

      await mkdir(PHOTO_DIRECTORY, { recursive: true });

      savedPhotoAbsolutePath = path.join(PHOTO_DIRECTORY, fileName);

      await writeFile(savedPhotoAbsolutePath, photoBytes, { flag: "wx" });

      profilePhotoPath = `employees/${fileName}`;
    }

    const employee = await prisma.$transaction(async (transaction) => {
      const createdEmployee = await transaction.employees.create({
        data: {
          employee_no: employeeNo,
          first_name: firstName,
          middle_name: middleName,
          last_name: lastName,
          gender,
          date_of_birth: dateOfBirth,
          department_id: departmentId,
          position_id: positionId,
          phone,
          email,
          date_joined: dateJoined,
          employment_status: employmentStatus,
          employment_type: employmentType,
          profile_photo_path: profilePhotoPath,
        },
        select: {
          id: true,
          employee_no: true,
          first_name: true,
          last_name: true,
        },
      });

      await transaction.audit_logs.create({
        data: {
          user_id: session.userId,
          action: "EMPLOYEE_CREATED",
          entity_type: "employees",
          entity_id: createdEmployee.id,
          details: {
            employee_no: createdEmployee.employee_no,
            employee_name: `${createdEmployee.first_name} ${createdEmployee.last_name}`,
            department_id: departmentId,
            unit_id: unitId,
            position_id: positionId,
            employment_type: employmentType,
            profile_photo_uploaded: Boolean(profilePhotoPath),
          },
        },
      });

      return createdEmployee;
    });

    savedPhotoAbsolutePath = null;

    return NextResponse.json(
      {
        success: true,
        message: "Employee registered successfully.",
        employee,
      },
      { status: 201 },
    );
  } catch (error) {
    if (savedPhotoAbsolutePath) {
      try {
        await unlink(savedPhotoAbsolutePath);
      } catch {
        // Ignore cleanup errors; preserve the original API error.
      }
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Employee number already exists." },
        { status: 409 },
      );
    }

    console.error("Employee registration failed:", error);

    return NextResponse.json(
      { error: "Unable to register employee. Please try again." },
      { status: 500 },
    );
  }
}