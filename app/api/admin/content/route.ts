import { isAdmin } from "@/lib/guard";
import { extractImages } from "@/lib/images";
import { listIssues, portfolioSchema } from "@/lib/schema";
import { readContent, savesToGitHub, StoreError, writeContent } from "@/lib/store";

const signedOut = () => Response.json({ error: "Please sign in again." }, { status: 401 });

function failed(error: unknown) {
  if (error instanceof StoreError) return Response.json({ error: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function GET() {
  if (!(await isAdmin())) return signedOut();
  try {
    return Response.json({ ...(await readContent()), redeploys: savesToGitHub() });
  } catch (error) {
    return failed(error);
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return signedOut();
  const body = await request.json().catch(() => null);
  if (typeof body?.version !== "string") return Response.json({ error: "Invalid request." }, { status: 400 });

  let extracted;
  try {
    extracted = extractImages(body.content);
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
  const parsed = portfolioSchema.safeParse(extracted.content);
  if (!parsed.success) {
    return Response.json({ error: "Please fix these fields:", issues: listIssues(parsed.error) }, { status: 400 });
  }
  try {
    const version = await writeContent(parsed.data, body.version, extracted.images);
    return Response.json({ content: parsed.data, version });
  } catch (error) {
    return failed(error);
  }
}
