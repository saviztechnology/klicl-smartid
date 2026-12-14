import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "smartid_session";
const SESSION_DURATION = 8 * 60 * 60;

export type SmartIDSession = {
  userId: string;
  username: string;
  roles: string[];
};

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 80) {
    throw new Error("SESSION_SECRET is missing or invalid.");
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  session: SmartIDSession,
): Promise<string> {
  return new SignJWT({
    username: session.username,
    roles: session.roles,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.userId)
    .setIssuer("klicl-smartid")
    .setAudience("smartid-app")
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export async function setSessionCookie(
  session: SmartIDSession,
): Promise<void> {
  const token = await createSessionToken(session);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function getCurrentSession(): Promise<SmartIDSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: "klicl-smartid",
      audience: "smartid-app",
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.username !== "string" ||
      !Array.isArray(payload.roles) ||
      !payload.roles.every((role) => typeof role === "string")
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      username: payload.username,
      roles: payload.roles,
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}