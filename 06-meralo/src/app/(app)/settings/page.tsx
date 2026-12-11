import { redirect } from "next/navigation";
import SettingsClient from "@/components/SettingsClient";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();

  return <SettingsClient lang={lang} name={user.name} email={user.email} />;
}
