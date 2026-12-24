import type { Profile } from "@/lib/schema";
import { pages } from "@/lib/site";
import { PageLink } from "./Shell";

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="footer">
      <PageLink href="/contact" className="footer-cta" aria-label="Start a project">
        <span className="display stretch">Let’s build it</span>
      </PageLink>
      <div className="footer-row">
        <nav aria-label="Footer">
          {pages.map((p) => <PageLink key={p.href} href={p.href}>{p.label}</PageLink>)}
        </nav>
        <div>
          {profile.socials.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
          {profile.email && <a href={`mailto:${profile.email}`}>Email</a>}
        </div>
      </div>
      <p>© {new Date().getFullYear()} {profile.firstName} {profile.lastName}</p>
    </footer>
  );
}
