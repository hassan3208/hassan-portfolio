import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { FadeUp } from "@/components/motion";
import { PageTitle } from "@/components/PageTitle";
import { portfolio } from "@/lib/content";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  const { profile, services } = portfolio;
  return (
    <>
      <PageTitle title="Start a project">Tell me what you want to build or stop doing by hand.</PageTitle>
      <section className="section section-tight contact">
        <FadeUp>{profile.email && <ContactForm email={profile.email} topics={services.map((s) => s.title)} />}</FadeUp>
        <FadeUp delay={0.1} className="contact-side">
          {profile.availability && <p>{profile.availability}</p>}
          {profile.location && <p>{profile.location}</p>}
          <ul>{profile.socials.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>
        </FadeUp>
      </section>
    </>
  );
}
