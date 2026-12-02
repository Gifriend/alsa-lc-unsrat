"use client";

import { useEffect, useState } from "react";
import { History, Plus, Save, Trash2, Users } from "lucide-react";
import {
  DEFAULT_BOD_PAGE_CONTENT,
  type BODAffair,
  type BODPageContent,
  type LeadershipHistoryEntry,
} from "@/lib/bod-content";

export default function BODContentManagement() {
  const [content, setContent] = useState<BODPageContent>(
    DEFAULT_BOD_PAGE_CONTENT,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [canSave, setCanSave] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch("/api/bod-content");
        if (response.ok) {
          const data = (await response.json()) as BODPageContent;
          setContent(data);
          setCanSave(true);
        } else {
          setMessage("Konten belum dapat dimuat. Muat ulang halaman admin.");
        }
      } catch (error) {
        console.error("Failed to fetch BOD page content:", error);
        setMessage("Konten belum dapat dimuat. Muat ulang halaman admin.");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchContent();
  }, []);

  const updateHistoryEntry = (
    index: number,
    updates: Partial<LeadershipHistoryEntry>,
  ) => {
    setContent((current) => ({
      ...current,
      leadershipHistory: current.leadershipHistory.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...updates } : entry,
      ),
    }));
    setMessage("");
  };

  const updateAffair = (index: number, updates: Partial<BODAffair>) => {
    setContent((current) => ({
      ...current,
      affairs: current.affairs.map((affair, affairIndex) =>
        affairIndex === index ? { ...affair, ...updates } : affair,
      ),
    }));
    setMessage("");
  };

  const addHistoryEntry = () => {
    setContent((current) => ({
      ...current,
      leadershipHistory: [
        ...current.leadershipHistory,
        { term: "", director: "", theme: "", isIncumbent: false },
      ],
    }));
    setMessage("");
  };

  const removeHistoryEntry = (index: number) => {
    setContent((current) => ({
      ...current,
      leadershipHistory: current.leadershipHistory.filter(
        (_, entryIndex) => entryIndex !== index,
      ),
    }));
    setMessage("");
  };

  const handleSave = async () => {
    const hasBlankAffair = content.affairs.some(
      (affair) => !affair.name.trim() || !affair.desc.trim(),
    );
    const hasBlankHistory = content.leadershipHistory.some(
      (entry) => !entry.term.trim() || !entry.director.trim() || !entry.theme.trim(),
    );
    const incumbentCount = content.leadershipHistory.filter(
      (entry) => entry.isIncumbent,
    ).length;

    if (
      !content.historyEyebrow.trim() ||
      !content.historyTitle.trim() ||
      !content.departmentalEyebrow.trim() ||
      !content.departmentalTitle.trim() ||
      !content.departmentalDescription.trim() ||
      hasBlankAffair ||
      hasBlankHistory ||
      incumbentCount > 1
    ) {
      setMessage(
        incumbentCount > 1
          ? "Tandai maksimal satu direktur aktif."
          : "Lengkapi semua judul, deskripsi, dan data riwayat sebelum menyimpan.",
      );
      return;
    }

    setIsSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/bod-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });

      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message || "Konten gagal disimpan.");
        return;
      }

      setMessage(result.message || "Konten berhasil disimpan.");
    } catch (error) {
      console.error("Failed to save BOD page content:", error);
      setMessage("Konten gagal disimpan. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_4px_25px_rgba(22,57,103,0.04)]">
      <div className="flex flex-col gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-blue-600">
            Data Center & Public Board
          </span>
          <h3 className="font-serif text-xl font-bold text-[#163967] sm:text-2xl">
            Leadership History & Departmental Focus
          </h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-gray-500 sm:text-sm">
            Kelola riwayat direktur dan lima affairs. Perubahan tampil di halaman
            Board serta Data Center.
          </p>
        </div>
        {isLoading && (
          <span className="text-xs font-medium text-gray-400">
            Memuat konten...
          </span>
        )}
      </div>

      <div className="space-y-10 p-6 sm:p-8">
        <div className="space-y-5">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <History size={18} className="text-[#163967]" />
            <h4 className="font-serif text-lg font-bold text-[#163967]">
              Legacy of Directors
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-gray-600">
              Label bagian
              <input
                value={content.historyEyebrow}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    historyEyebrow: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
              />
            </label>
            <label className="block text-xs font-semibold text-gray-600">
              Judul
              <input
                value={content.historyTitle}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    historyTitle: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
              />
            </label>
          </div>

          <div className="space-y-3">
            {content.leadershipHistory.map((entry, index) => (
              <div
                key={index}
                className="rounded-xl border border-gray-200 bg-slate-50/70 p-4 sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#163967]">
                    Director {String(index + 1).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeHistoryEntry(index)}
                    aria-label={`Hapus riwayat direktur ${index + 1}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="block text-xs font-semibold text-gray-600">
                    Term
                    <input
                      value={entry.term}
                      onChange={(event) =>
                        updateHistoryEntry(index, { term: event.target.value })
                      }
                      placeholder="2025 - 2026"
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-gray-600">
                    Nama direktur
                    <input
                      value={entry.director}
                      onChange={(event) =>
                        updateHistoryEntry(index, { director: event.target.value })
                      }
                      placeholder="Nama lengkap direktur"
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-gray-600">
                    Tema kepengurusan
                    <input
                      value={entry.theme}
                      onChange={(event) =>
                        updateHistoryEntry(index, { theme: event.target.value })
                      }
                      placeholder="Tema atau slogan kepengurusan"
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
                    />
                  </label>
                </div>

                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={entry.isIncumbent}
                    onChange={(event) => {
                      if (event.target.checked) {
                        setContent((current) => ({
                          ...current,
                          leadershipHistory: current.leadershipHistory.map(
                            (item, itemIndex) => ({
                              ...item,
                              isIncumbent: itemIndex === index,
                            }),
                          ),
                        }));
                        setMessage("");
                      } else {
                        updateHistoryEntry(index, { isIncumbent: false });
                      }
                    }}
                    className="h-4 w-4 rounded border-gray-300 text-[#163967] focus:ring-[#163967]"
                  />
                  Direktur aktif saat ini
                </label>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addHistoryEntry}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-dashed border-[#163967]/30 px-4 py-2 text-xs font-bold text-[#163967] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163967]"
          >
            <Plus size={15} /> Tambah riwayat direktur
          </button>
        </div>

        <div className="space-y-5">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Users size={18} className="text-[#163967]" />
            <h4 className="font-serif text-lg font-bold text-[#163967]">
              Departmental Focus
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-gray-600">
              Label bagian
              <input
                value={content.departmentalEyebrow}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    departmentalEyebrow: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
              />
            </label>
            <label className="block text-xs font-semibold text-gray-600">
              Judul
              <input
                value={content.departmentalTitle}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    departmentalTitle: event.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
              />
            </label>
            <label className="block text-xs font-semibold text-gray-600 sm:col-span-2">
              Deskripsi
              <textarea
                rows={2}
                value={content.departmentalDescription}
                onChange={(event) =>
                  setContent((current) => ({
                    ...current,
                    departmentalDescription: event.target.value,
                  }))
                }
                className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {content.affairs.map((affair, index) => (
              <div
                key={affair.id}
                className="rounded-xl border border-gray-200 bg-slate-50/70 p-4 sm:p-5"
              >
                <span className="mb-3 block text-xs font-bold uppercase tracking-wider text-[#163967]">
                  Pilar {String(index + 1).padStart(2, "0")}
                </span>
                <label className="block text-xs font-semibold text-gray-600">
                  Nama affairs
                  <input
                    value={affair.name}
                    onChange={(event) =>
                      updateAffair(index, { name: event.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
                  />
                </label>
                <label className="mt-3 block text-xs font-semibold text-gray-600">
                  Fokus dan deskripsi
                  <textarea
                    rows={3}
                    value={affair.desc}
                    onChange={(event) =>
                      updateAffair(index, { desc: event.target.value })
                    }
                    className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#163967] focus:outline-none focus:ring-2 focus:ring-[#163967]/10"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className="text-xs font-medium text-gray-500">
            {message}
          </p>
          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading || isSaving || !canSave}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#163967] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#112d52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163967] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={15} />
            {isSaving ? "Menyimpan..." : "Simpan konten Board & Data Center"}
          </button>
        </div>
      </div>
    </section>
  );
}
