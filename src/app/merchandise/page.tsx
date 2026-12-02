import { Metadata } from "next";
import MerchandisePage from "./components/MerchandisePage";


export const metadata: Metadata = {
  title: "ALSA LC UNSRAT - E-Catalogue Merch",
  description:
    "Explore the official ALSA LC UNSRAT merchandise collection and order through WhatsApp.",
};

export default function Merchandise(){
  return <MerchandisePage/>
}
