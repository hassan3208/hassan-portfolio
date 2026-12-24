import type { Testimonial } from "@/lib/schema";
import { FadeUp, RiseText } from "./motion";

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="section">
      <h2 className="display title"><RiseText text="What clients say" /></h2>
      <div className="quotes">
        {items.map((item, i) => (
          <FadeUp key={i} delay={(i % 2) * 0.12}>
            <figure>
              <blockquote>{item.quote}</blockquote>
              <figcaption><strong>{item.name}</strong>{item.title && <span>{item.title}</span>}</figcaption>
            </figure>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}
