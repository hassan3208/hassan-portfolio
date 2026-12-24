import type { Metadata } from "next";
import { Admin } from "@/components/admin/Admin";
import { isAdmin } from "@/lib/guard";
import "./admin.css";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  return <Admin signedIn={await isAdmin()} />;
}
