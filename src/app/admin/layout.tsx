import type { Metadata } from "next";
import { isAdmin } from "@/lib/admin-auth";
import { AdminSidebar } from "./AdminSidebar";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const signedIn = await isAdmin();

  // Signed-out visitors only see the sign-in card (or the redirect to it).
  if (!signedIn) {
    return <div className="container adm">{children}</div>;
  }

  return (
    <div className="adm-shell">
      <AdminSidebar />
      <div className="adm adm-main">{children}</div>
    </div>
  );
}
