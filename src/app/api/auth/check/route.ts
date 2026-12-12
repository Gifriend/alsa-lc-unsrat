import { hasValidAdminSession } from "@/lib/admin-session"

export async function GET() {
  const authenticated = await hasValidAdminSession()

  return Response.json({ authenticated }, { status: 200 })
}
