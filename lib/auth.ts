import { cookies } from "next/headers";
import { verify } from "jsonwebtoken";
import { env } from "./env";

export const verifyAuth = async () => {
  const cookieStore = await cookies();
  const jwt = cookieStore.get("jwt")?.value;

  if (!jwt) {
    return false;
  }

  try {
    verify(jwt, env.JWT_SECRET);
  } catch (_) {
    return null;
  }
};
