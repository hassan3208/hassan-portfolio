import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { Timeline } from "@/components/Timeline";
import { portfolio } from "@/lib/content";

export const metadata: Metadata = { title: "Experience" };

export default function ExperiencePage() {
  return (
    <>
      <PageTitle title="Experience">Where I’ve worked and what I did there.</PageTitle>
      <section className="section section-tight"><Timeline items={portfolio.experience} /></section>
    </>
  );
}
