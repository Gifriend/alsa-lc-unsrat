import { adminDb } from "@/lib/firebase-admin"
import { hasValidAdminSession } from "@/lib/admin-session"

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const isAuthenticated = await hasValidAdminSession()
  if (!isAuthenticated) {
    return Response.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json()

    await adminDb
      .collection("history")
      .doc(id)
      .update({
        ...body,
        updatedAt: new Date(),
      })

    return Response.json({ id, ...body })
  } catch (error) {
    console.error("Error updating history:", error)
    return Response.json({ message: "Error updating history" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const isAuthenticated = await hasValidAdminSession()
  if (!isAuthenticated) {
    return Response.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params

    await adminDb. collection("history"). doc(id).delete()

    return Response. json({ message: "History deleted" })
  } catch (error) {
    console.error("Error deleting history:", error)
    return Response. json({ message: "Error deleting history" }, { status: 500 })
  }
}