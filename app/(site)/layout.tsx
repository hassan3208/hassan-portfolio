import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Shell } from "@/components/Shell";
import { portfolio } from "@/lib/content";

export default function SiteLayout({ children }: { children: ReactNode }) {
  const { profile } = portfolio;
  return (
    <Shell>
      <a className="skip" href="#main">Skip to content</a>
      <Header name={profile.firstName} socials={profile.socials} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer profile={profile} />
    </Shell>
  );
}
