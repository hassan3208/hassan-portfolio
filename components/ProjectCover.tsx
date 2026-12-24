import type { Project } from "@/lib/schema";
import { LivePreview } from "./LivePreview";

function isLight(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  return r * 0.299 + g * 0.587 + b * 0.114 > 140;
}

/** The project's image, or a poster drawn from its colour and title when there is none. */
export function ProjectCover({ project, eager = false, opensSite = false }: { project: Project; eager?: boolean; opensSite?: boolean }) {
  const preview = project.liveUrl && <LivePreview slug={project.slug} url={project.liveUrl} opensSite={opensSite} />;
  if (project.image) {
    return <div className="cover"><img src={project.image} alt="" loading={eager ? "eager" : "lazy"} />{preview}</div>;
  }
  const seed = [...project.title].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const ink = isLight(project.color) ? "#0d0e14" : "#ffffff";
  return (
    <div className="cover cover-art" style={{ background: project.color, color: ink }} aria-hidden="true">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
        <Pattern kind={seed % 4} />
      </svg>
      <span className="display">{project.title}</span>
      {preview}
    </div>
  );
}

function Pattern({ kind }: { kind: number }) {
  const list = (n: number) => Array.from({ length: n }, (_, i) => i);
  if (kind === 0) return <g strokeWidth="14" opacity=".2">{list(7).map((i) => <circle key={i} cx="330" cy="60" r={20 + i * 34} />)}</g>;
  if (kind === 1) return <g fill="currentColor" stroke="none" opacity=".18">{list(14).map((i) => <rect key={i} x={i * 30} y={0} width="16" height={50 + ((i * 67) % 190)} />)}</g>;
  if (kind === 2) return <g fill="currentColor" stroke="none" opacity=".22">{list(60).map((i) => <circle key={i} cx={20 + (i % 10) * 40} cy={20 + Math.floor(i / 10) * 40} r={3 + ((i * 7) % 11)} />)}</g>;
  return <g strokeWidth="18" opacity=".18">{list(12).map((i) => <path key={i} d={`M${i * 52 - 120} 320 L${i * 52 + 80} -20`} />)}</g>;
}
