"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_BOD_PAGE_CONTENT,
  type BODPageContent,
} from "@/lib/bod-content";

export default function LeadershipContent() {
  const [content, setContent] = useState<BODPageContent>(
    DEFAULT_BOD_PAGE_CONTENT,
  );

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch("/api/bod-content");
        if (response.ok) {
          setContent((await response.json()) as BODPageContent);
        }
      } catch (error) {
        console.error("Failed to fetch Data Center leadership content:", error);
      }
    };

    void fetchContent();
  }, []);

  return (
    <div className="container-custom max-w-6xl space-y-14 pb-16 sm:pb-20">
      <section aria-labelledby="data-center-leadership-title">
        <div className="mb-7 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
            {content.historyEyebrow}
          </p>
          <h2
            id="data-center-leadership-title"
            className="font-serif text-2xl font-bold text-[#163967] sm:text-3xl"
          >
            {content.historyTitle}
          </h2>
        </div>

        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4">
          {content.leadershipHistory.map((entry, index) => (
            <article
              key={`${entry.term}-${entry.director}-${index}`}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_4px_25px_rgba(22,57,103,0.04)] sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#163967] text-xs font-bold text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="mb-0.5 text-xs font-bold text-blue-600">
                    Term {entry.term}
                  </p>
                  <h3 className="font-serif text-lg font-bold text-[#163967]">
                    {entry.director}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
                    {entry.theme}
                  </p>
                </div>
              </div>
              <span
                className={`self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-center ${
                  entry.isIncumbent
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                    : "bg-blue-50 text-[#163967]"
                }`}
              >
                {entry.isIncumbent ? "Direktur aktif" : "Direktur terdahulu"}
              </span>
            </article>
          ))}
          {content.leadershipHistory.length === 0 && (
            <p className="rounded-2xl border border-dashed border-blue-200 bg-white p-8 text-center text-sm text-gray-500">
              Riwayat kepengurusan akan ditampilkan di sini.
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="data-center-affairs-title">
        <div className="mb-7 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
            {content.departmentalEyebrow}
          </p>
          <h2
            id="data-center-affairs-title"
            className="font-serif text-2xl font-bold text-[#163967] sm:text-3xl"
          >
            {content.departmentalTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
            {content.departmentalDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.affairs.map((affair, index) => (
            <article
              key={affair.id}
              className="rounded-2xl border border-blue-100 bg-white p-6 shadow-[0_4px_25px_rgba(22,57,103,0.04)]"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-[#163967]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mb-2 font-serif text-lg font-bold text-[#163967]">
                {affair.name}
              </h3>
              <p className="text-sm leading-relaxed text-gray-600">
                {affair.desc}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
