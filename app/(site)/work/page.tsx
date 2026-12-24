import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { WorkGrid } from "@/components/WorkGrid";
import { portfolio } from "@/lib/content";

export const metadata: Metadata = { title: "Work" };

export default function Work() {
  return (
    <>
      <PageTitle title="Work">AI products, automations and websites I’ve designed and built.</PageTitle>
      <section className="section section-tight"><WorkGrid projects={portfolio.projects} /></section>
    </>
  );
}
