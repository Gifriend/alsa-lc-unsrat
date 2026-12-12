import { adminDb } from "@/lib/firebase-admin"
import { hasValidAdminSession } from "@/lib/admin-session"

export async function GET() {
  try {
    const snapshot = await adminDb.collection("founders").orderBy("period", "desc").get()
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return Response.json(data)
  } catch (error) {
    console.error("Error fetching founders:", error)
    return Response.json([], { status: 500 })
  }
}

export async function POST(request: Request) {
  const isAuthenticated = await hasValidAdminSession()
  if (!isAuthenticated) {
    return Response.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const docRef = await adminDb.collection("founders").add({
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    return Response.json({ id: docRef.id, ...body }, { status: 201 })
  } catch (error) {
    console.error("Error creating founder:", error)
    return Response.json({ message: "Error creating founder" }, { status: 500 })
  }
}
