import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getAdmin } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/");
  return (
    <div className="login">
      <LoginForm />
      <p className="muted small">No login yet? Run <code>pnpm admin:create you@example.com &quot;password&quot;</code></p>
    </div>
  );
}
