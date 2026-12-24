import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { ServiceList } from "@/components/ServiceList";
import { Testimonials } from "@/components/Testimonials";
import { portfolio } from "@/lib/content";

export const metadata: Metadata = { title: "Services" };

export default function Services() {
  return (
    <>
      <PageTitle title="Services">From a single landing page to an AI system that runs part of your business.</PageTitle>
      <div className="paper"><section className="section"><ServiceList services={portfolio.services} /></section></div>
      <Testimonials items={portfolio.testimonials} />
    </>
  );
}
