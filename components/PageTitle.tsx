import { FadeUp, RiseText } from "./motion";

export function PageTitle({ title, children }: { title: string; children?: string }) {
  return (
    <div className="page-title">
      <h1 className="display"><RiseText text={title} onLoad delay={0.15} /></h1>
      {children && <FadeUp delay={0.35}><p>{children}</p></FadeUp>}
    </div>
  );
}
