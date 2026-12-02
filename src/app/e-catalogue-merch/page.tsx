import type { Metadata } from "next";
import MerchandisePage from "../merchandise/components/MerchandisePage";

export const metadata: Metadata = {
  title: "ALSA LC UNSRAT - E-Catalogue Merch",
  description:
    "Explore the official ALSA LC UNSRAT merchandise collection and order through WhatsApp.",
};

export default function ECatalogueMerchPage() {
  return <MerchandisePage />;
}
