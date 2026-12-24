import type { Metadata } from "next";
import { Counter, FadeUp, RiseText, ScrollText } from "@/components/motion";
import { PageTitle } from "@/components/PageTitle";
import { PageLink } from "@/components/Shell";
import { Tags } from "@/components/Timeline";
import { portfolio } from "@/lib/content";

export const metadata: Metadata = { title: "About" };

export default function About() {
  const { profile, skills } = portfolio;
  const [lead, ...rest] = profile.about;
  return (
    <>
      <PageTitle title="About me">{profile.role}</PageTitle>
      <section className="section about">
        <FadeUp className="about-photo">
          <img src={profile.photo || "/sequence/lg/20.webp"} alt={`${profile.firstName} ${profile.lastName}`} loading="lazy" />
        </FadeUp>
        <div className="about-copy">
          {lead && <ScrollText text={lead} />}
          {rest.map((p, i) => <FadeUp key={i}><p>{p}</p></FadeUp>)}
          <FadeUp className="actions">
            <PageLink href="/experience" className="btn btn-red">My experience</PageLink>
            {profile.resumeUrl && <a className="btn btn-ghost" href={profile.resumeUrl} target="_blank" rel="noreferrer">Resume</a>}
          </FadeUp>
        </div>
      </section>
      {profile.stats.length > 0 && (
        <section className="stats">
          <dl>
            {profile.stats.map((s) => (
              <div key={s.label}><dt>{s.label}</dt><dd className="display"><Counter value={s.value} /></dd></div>
            ))}
          </dl>
        </section>
      )}
      {skills.length > 0 && (
        <section className="section">
          <h2 className="display title"><RiseText text="What I work with" /></h2>
          <div className="skills">
            {skills.map((s, i) => (
              <FadeUp key={s.group} delay={(i % 2) * 0.1}><h3>{s.group}</h3><Tags items={s.items} /></FadeUp>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
