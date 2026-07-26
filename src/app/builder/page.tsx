import type { Metadata } from "next";
import { read } from "@/lib/db";
import { siteUrl } from "@/lib/content";
import { PageHero } from "@/components/site/page-hero";
import { ServerBuilder } from "@/components/site/builder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Server Builder",
  description:
    "Pilih kelas prosesor lalu racik server Anda: CPU, RAM, penyimpanan, OS, Java, versi Minecraft, software, panel, region, dan add-on dengan harga realtime.",
  alternates: { canonical: siteUrl("/builder") },
  openGraph: { title: "Server Builder | WangStore", url: siteUrl("/builder") },
};

export default async function BuilderPage() {
  const db = await read();

  return (
    <>
      <PageHero
        eyebrow="Server Builder"
        title="Racik server persis seperti yang Anda butuhkan"
        description="Tiga kelas prosesor: Low (Xeon E5-2690 v4) bebas diracik mulai Rp45.000 per bulan, Medium (Xeon Gold 6138) sedang disiapkan, dan High (Ryzen 9 9950X) dalam paket tetap mulai Rp300.000 per bulan."
      />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <ServerBuilder
          formula={db.priceFormula}
          regions={db.regions}
          whatsapp={db.settings.social.whatsapp}
        />
      </section>
    </>
  );
}
