import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();

  return (
    <AppShell user={user} lang={lang}>
      {children}
    </AppShell>
  );
}
