import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost">
      <h1 className="display">Nothing here</h1>
      <p>This page was moved or never existed.</p>
      <Link className="btn btn-light" href="/">Back to home</Link>
    </main>
  );
}
