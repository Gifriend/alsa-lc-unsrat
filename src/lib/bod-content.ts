export interface BODAffair {
  id: string;
  name: string;
  desc: string;
}

export interface LeadershipHistoryEntry {
  term: string;
  director: string;
  theme: string;
  isIncumbent: boolean;
}

export interface BODPageContent {
  historyEyebrow: string;
  historyTitle: string;
  departmentalEyebrow: string;
  departmentalTitle: string;
  departmentalDescription: string;
  affairs: BODAffair[];
  leadershipHistory: LeadershipHistoryEntry[];
}

export const DEFAULT_BOD_PAGE_CONTENT: BODPageContent = {
  historyEyebrow: "Legacy of Directors",
  historyTitle: "Leadership History",
  departmentalEyebrow: "Departmental Focus",
  departmentalTitle: "Bagan Kepengurusan Per Affairs",
  departmentalDescription: "Lima pilar operasional pengurus ALSA LC UNSRAT.",
  affairs: [
    {
      id: "internal",
      name: "Internal Affairs",
      desc: "Managing internal cohesion, member development, and organizational harmony.",
    },
    {
      id: "external",
      name: "External Affairs",
      desc: "Fostering institutional partnerships, alumni network, and public relations.",
    },
    {
      id: "finance",
      name: "Finance Affairs",
      desc: "Directing treasury, budgeting, fundraising, and merchandise ventures.",
    },
    {
      id: "aat",
      name: "Academic & Activities Training",
      desc: "Organizing legal workshops, moot court simulations, and scholastic research.",
    },
    {
      id: "ict",
      name: "Information & Communication Technology",
      desc: "Managing digital platforms, creative branding, website, and technical systems.",
    },
  ],
  leadershipHistory: [
    {
      term: "2025 - 2026",
      director: "Nathania E. Kembuan",
      theme: "Catalyst of Collaboration & Legal Excellence",
      isIncumbent: true,
    },
  ],
};
