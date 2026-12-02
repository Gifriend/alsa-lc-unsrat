import { adminDb } from "@/lib/firebase-admin";
import {
  DEFAULT_BOD_PAGE_CONTENT,
  type BODPageContent,
} from "@/lib/bod-content";
import { cookies } from "next/headers";

const SETTINGS_DOCUMENT = "bod_content";

async function isAuthenticated() {
  const cookieStore = await cookies();
  return cookieStore.get("admin_auth")?.value === "true";
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidContent(value: unknown): value is BODPageContent {
  if (!value || typeof value !== "object") return false;
  const content = value as Partial<BODPageContent>;

  return (
    isNonEmptyString(content.historyEyebrow) &&
    isNonEmptyString(content.historyTitle) &&
    isNonEmptyString(content.departmentalEyebrow) &&
    isNonEmptyString(content.departmentalTitle) &&
    isNonEmptyString(content.departmentalDescription) &&
    Array.isArray(content.affairs) &&
    content.affairs.length === 5 &&
    content.affairs.every(
      (affair) =>
        affair !== null &&
        typeof affair === "object" &&
        isNonEmptyString(affair.id) &&
        isNonEmptyString(affair.name) &&
        isNonEmptyString(affair.desc),
    ) &&
    new Set(content.affairs.map((affair) => affair.id)).size === 5 &&
    Array.isArray(content.leadershipHistory) &&
    content.leadershipHistory.every(
      (entry) =>
        entry !== null &&
        typeof entry === "object" &&
        isNonEmptyString(entry.term) &&
        isNonEmptyString(entry.director) &&
        isNonEmptyString(entry.theme) &&
        typeof entry.isIncumbent === "boolean",
    ) &&
    content.leadershipHistory.filter((entry) => entry.isIncumbent).length <= 1
  );
}

export async function GET() {
  try {
    const snapshot = await adminDb
      .collection("settings")
      .doc(SETTINGS_DOCUMENT)
      .get();
    const saved = snapshot.data();
    const savedContent = {
      ...DEFAULT_BOD_PAGE_CONTENT,
      ...saved,
    } as BODPageContent;

    return Response.json(
      isValidContent(savedContent)
        ? savedContent
        : DEFAULT_BOD_PAGE_CONTENT,
    );
  } catch (error) {
    console.error("Error fetching BOD page content:", error);
    return Response.json(
      { message: "Gagal memuat konten Board dan Data Center." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const content: unknown = await request.json();
    if (!isValidContent(content)) {
      return Response.json(
        { message: "Konten riwayat dan lima affairs harus diisi dengan benar." },
        { status: 400 },
      );
    }

    const normalizedContent: BODPageContent = {
      historyEyebrow: content.historyEyebrow.trim(),
      historyTitle: content.historyTitle.trim(),
      departmentalEyebrow: content.departmentalEyebrow.trim(),
      departmentalTitle: content.departmentalTitle.trim(),
      departmentalDescription: content.departmentalDescription.trim(),
      affairs: content.affairs.map((affair) => ({
        id: affair.id.trim(),
        name: affair.name.trim(),
        desc: affair.desc.trim(),
      })),
      leadershipHistory: content.leadershipHistory.map((entry) => ({
        term: entry.term.trim(),
        director: entry.director.trim(),
        theme: entry.theme.trim(),
        isIncumbent: entry.isIncumbent,
      })),
    };

    await adminDb
      .collection("settings")
      .doc(SETTINGS_DOCUMENT)
      .set({ ...normalizedContent, updatedAt: new Date() });

    return Response.json({ message: "Konten Board dan Data Center berhasil diperbarui." });
  } catch (error) {
    console.error("Error updating BOD page content:", error);
    return Response.json(
      { message: "Gagal memperbarui konten Board dan Data Center." },
      { status: 500 },
    );
  }
}
