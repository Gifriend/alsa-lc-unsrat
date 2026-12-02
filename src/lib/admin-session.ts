import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";

export async function hasValidAdminSession() {
  const cookie = (await cookies()).get("admin_auth");
  if (!cookie?.value) return false;

  try {
    await adminAuth.getUser(cookie.value);
    return true;
  } catch {
    return false;
  }
}
