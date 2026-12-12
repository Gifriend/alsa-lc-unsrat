import { adminDb } from "@/lib/firebase-admin"
import { hasValidAdminSession } from "@/lib/admin-session"

export async function GET() {
  try {
    const snapshot = await adminDb.collection("merchandise").orderBy("createdAt", "desc").get()
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return Response.json(data)
  } catch (error) {
    console.error("Error fetching merchandise:", error)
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
    const docRef = await adminDb.collection("merchandise").add({
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    return Response.json({ id: docRef.id, ...body }, { status: 201 })
  } catch (error) {
    console.error("Error creating merchandise:", error)
    return Response.json({ message: "Error creating merchandise" }, { status: 500 })
  }
}
