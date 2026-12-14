import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken } from "@/lib/session";
function getRequestBaseUrl(request: NextRequest) {
  const host = request.headers.get("host");
  const protocol = (
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    request.nextUrl.protocol.replace(/:$/, "")
  ).toLowerCase();

  if (!host) {
    throw new Error("Request host is missing.");
  }

  return `${protocol}://${host}`;
}

function failure(
  request: NextRequest,
  isForm: boolean,
  message: string,
  status: number,
) {
  if (isForm) {
    const code = status === 401 || status === 400 ? "invalid" : "server";
    return NextResponse.redirect(
      new URL(`/login?error=${code}`, getRequestBaseUrl(request)),
      { status: 303 },
    );
  }

  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";
  const isForm = !contentType.includes("application/json");

  try {
    const origin = request.headers.get("origin");
    const requestHost = request.headers.get("host");
    const expectedProtocol = (
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      request.nextUrl.protocol.replace(/:$/, "")
    ).toLowerCase();

    if (origin) {
      let originUrl: URL;

      try {
        originUrl = new URL(origin);
      } catch {
        return failure(request, isForm, "Invalid request origin.", 403);
      }

      if (
        !requestHost ||
        originUrl.host.toLowerCase() !== requestHost.toLowerCase() ||
        originUrl.protocol !== `${expectedProtocol}:`
      ) {
        return failure(request, isForm, "Invalid request origin.", 403);
      }
    }

    let username = "";
    let password = "";

    if (isForm) {
      const formData = await request.formData();
      const usernameValue = formData.get("username");
      const passwordValue = formData.get("password");

      username =
        typeof usernameValue === "string" ? usernameValue.trim() : "";
      password =
        typeof passwordValue === "string" ? passwordValue : "";
    } else {
      const body = await request.json();
      username =
        typeof body.username === "string" ? body.username.trim() : "";
      password =
        typeof body.password === "string" ? body.password : "";
    }

    if (!username || !password || password.length > 200) {
      return failure(
        request,
        isForm,
        "Username and password are required.",
        400,
      );
    }

    const user = await prisma.app_users.findUnique({
      where: { username },
      include: {
        user_roles: {
          include: {
            roles: true,
          },
        },
      },
    });

    if (!user || !user.is_active) {
      return failure(
        request,
        isForm,
        "Invalid username or password.",
        401,
      );
    }

    const passwordMatches = await compare(password, user.password_hash);

    if (!passwordMatches) {
      return failure(
        request,
        isForm,
        "Invalid username or password.",
        401,
      );
    }

    const roles = user.user_roles
      .map((userRole) => userRole.roles.role_name)
      .filter((role): role is string => Boolean(role));

    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      roles,
    });

    await prisma.app_users.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    });

    const response = isForm
      ? NextResponse.redirect(new URL("/", getRequestBaseUrl(request)), { status: 303 })
      : NextResponse.json({
          success: true,
          user: { username: user.username, roles },
        });

    response.cookies.set("smartid_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 8 * 60 * 60,
    });

    return response;
  } catch {
    return failure(
      request,
      isForm,
      "Unable to process login. Please try again.",
      500,
    );
  }
}