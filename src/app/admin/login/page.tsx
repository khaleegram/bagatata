import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="adm-narrow">
      <span className="adm-eyebrow">Bagatata admin</span>
      <h1>Sign in</h1>
      {adminConfigured() ? (
        <LoginForm />
      ) : (
        <p className="adm-card adm-notice">
          The admin area is switched off. Set <code>ADMIN_PASSWORD</code> (at
          least 12 characters) in the environment to enable it.
        </p>
      )}
    </div>
  );
}
