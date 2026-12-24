import { FeaturedWork } from "@/components/FeaturedWork";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { FadeUp, RiseText, ScrollText } from "@/components/motion";
import { ServiceList } from "@/components/ServiceList";
import { PageLink } from "@/components/Shell";
import { Testimonials } from "@/components/Testimonials";
import { portfolio } from "@/lib/content";

export default function Home() {
  const { profile, projects, services, testimonials } = portfolio;
  const featured = projects.filter((p) => p.featured);
  return (
    <>
      <Hero profile={profile} services={services} />
      <section className="section intro">
        <ScrollText text={profile.intro} />
        <FadeUp><PageLink href="/about" className="btn btn-ghost">More about me</PageLink></FadeUp>
      </section>
      <Marquee items={profile.marquee} />
      {featured.length > 0 && (
        <section className="section">
          <div className="title-row">
            <h2 className="display title"><RiseText text="Selected work" /></h2>
            <PageLink href="/work" className="btn btn-ghost">All projects</PageLink>
          </div>
          <FeaturedWork projects={featured} />
        </section>
      )}
      {services.length > 0 && (
        <section className="paper">
          <div className="section">
            <h2 className="display title"><RiseText text="How I can help" /></h2>
            <ServiceList services={services} />
          </div>
        </section>
      )}
      <Testimonials items={testimonials} />
      {profile.clients.length > 0 && (
        <section className="section clients">
          <h2>Clients I’ve worked with</h2>
          <ul>{profile.clients.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>
      )}
    </>
  );
}
