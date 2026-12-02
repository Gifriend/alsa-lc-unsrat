import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  FolderKanban,
  ShoppingBag,
  Trophy,
  UsersRound,
} from "lucide-react";
import Footer from "@/components/footer";
import Navigation from "@/components/navigation";
import LeadershipContent from "./components/LeadershipContent";

export const metadata: Metadata = {
  title: "ALSA LC UNSRAT - Datacenter",
  description:
    "Pusat akses digital untuk dokumen, publikasi, program, dan informasi ALSA LC UNSRAT.",
};

const collections = [
  {
    title: "Arsip & Dokumen",
    description:
      "Temukan dokumen dan sumber informasi yang tersedia untuk anggota dan pengunjung.",
    href: "/resources",
    icon: FileText,
    label: "Jelajahi resources",
  },
  {
    title: "Publikasi & Artikel Hukum",
    description:
      "Baca publikasi, artikel, dan karya ilmiah dari komunitas ALSA LC UNSRAT.",
    href: "/publications",
    icon: BookOpen,
    label: "Lihat publikasi",
  },
  {
    title: "Program & Kegiatan",
    description:
      "Lihat rangkaian program kerja dan kegiatan yang dijalankan chapter.",
    href: "/proker",
    icon: FolderKanban,
    label: "Lihat program",
  },
  {
    title: "Prestasi",
    description:
      "Jelajahi pencapaian dan cerita anggota ALSA LC UNSRAT.",
    href: "/achievements",
    icon: Trophy,
    label: "Jelajahi prestasi",
  },
  {
    title: "Board of Directors",
    description:
      "Kenali pengurus yang mengoordinasikan kegiatan dan organisasi chapter.",
    href: "/bod",
    icon: UsersRound,
    label: "Kenali pengurus",
  },
  {
    title: "E-Catalogue Merch",
    description:
      "Lihat koleksi merchandise resmi dan kirim pemesanan melalui WhatsApp.",
    href: "/e-catalogue-merch",
    icon: ShoppingBag,
    label: "Buka e-catalogue",
  },
];

export default function DatacenterPage() {
  return (
    <main className="min-h-screen bg-[#f8faff] text-gray-900 flex flex-col justify-between">
      <div>
        <Navigation />

        <section className="hero-blue-gradient relative overflow-hidden pt-32 pb-20 text-white">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-blue-400/15 via-transparent to-transparent" />
          <div className="container-custom relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200 backdrop-blur-md">
              <span>ALSA LC UNSRAT</span>
              <span aria-hidden="true">&bull;</span>
              <span>Datacenter</span>
            </div>
            <h1 className="mb-3 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              Pusat Informasi Digital
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-blue-100 md:text-base">
              Satu tempat untuk mengakses dokumen, publikasi, program, dan
              informasi ALSA Local Chapter Universitas Sam Ratulangi.
            </p>
          </div>
        </section>

        <section className="container-custom max-w-6xl py-14 sm:py-16">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#7D96B6]">
              Jelajahi koleksi
            </p>
            <h2 className="mb-3 font-serif text-2xl font-bold text-[#163967] sm:text-3xl">
              Informasi ALSA dalam satu tempat
            </h2>
            <p className="text-sm leading-relaxed text-gray-600 sm:text-base">
              Pilih kategori untuk membuka halaman dan materi yang tersedia di
              website ALSA LC UNSRAT.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => {
              const Icon = collection.icon;

              return (
                <Link
                  key={collection.href}
                  href={collection.href}
                  className="group flex min-h-60 flex-col rounded-2xl border border-blue-100 bg-white p-6 shadow-[0_4px_25px_rgba(22,57,103,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163967] focus-visible:ring-offset-2"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#163967] transition-colors group-hover:bg-[#163967] group-hover:text-white">
                      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      size={19}
                      className="text-blue-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#163967]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-serif text-xl font-bold text-[#163967]">
                    {collection.title}
                  </h3>
                  <p className="mb-6 flex-1 text-sm leading-relaxed text-gray-600">
                    {collection.description}
                  </p>
                  <span className="text-xs font-bold text-[#163967]">
                    {collection.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <LeadershipContent />
      </div>
      <Footer />
    </main>
  );
}
