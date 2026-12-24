import raw from "@/content/portfolio.json";
import { portfolioSchema } from "./schema.ts";

/** All site data. Edit content/portfolio.json by hand or through /admin. */
export const portfolio = portfolioSchema.parse(raw);
