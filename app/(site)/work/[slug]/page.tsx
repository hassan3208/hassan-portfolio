import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FadeUp, RiseText } from "@/components/motion";
import { ProjectCover } from "@/components/ProjectCover";
import { PageLink } from "@/components/Shell";
import { Tags } from "@/components/Timeline";
import { portfolio } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
const { projects } = portfolio;

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const next = projects[(index + 1) % projects.length]!;
  const facts = [["Client", project.client], ["Role", project.role], ["Year", project.year], ["Type", project.category]].filter(([, v]) => v);

  return (
    <article>
      <div className="page-title">
        <h1 className="display"><RiseText text={project.title} onLoad delay={0.15} /></h1>
        <FadeUp delay={0.35}><p>{project.summary}</p></FadeUp>
      </div>
      <div className="section section-tight">
        <FadeUp className="project-cover"><ProjectCover project={project} eager opensSite /></FadeUp>
        <div className="project-body">
          <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="project-copy">
            {project.description.map((p, i) => <FadeUp key={i}><p>{p}</p></FadeUp>)}
            {project.highlights.length > 0 && (
              <FadeUp><h2>Highlights</h2><ul className="points">{project.highlights.map((h) => <li key={h}>{h}</li>)}</ul></FadeUp>
            )}
            {project.tech.length > 0 && <FadeUp><h2>Built with</h2><Tags items={project.tech} /></FadeUp>}
            {(project.liveUrl || project.repoUrl) && (
              <div className="actions">
                {project.liveUrl && <a className="btn btn-red" href={project.liveUrl} target="_blank" rel="noreferrer">Visit site</a>}
                {project.repoUrl && <a className="btn btn-ghost" href={project.repoUrl} target="_blank" rel="noreferrer">View code</a>}
              </div>
            )}
          </div>
        </div>
      </div>
      {next !== project && (
        <PageLink href={`/work/${next.slug}`} className="next-project">
          <span>Next project</span>
          <strong className="display stretch">{next.title}</strong>
        </PageLink>
      )}
    </article>
  );
}
