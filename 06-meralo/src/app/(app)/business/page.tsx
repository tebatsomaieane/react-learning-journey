import { redirect } from "next/navigation";
import BusinessForm from "@/components/BusinessForm";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { getDictionary } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function BusinessPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();
  const dict = getDictionary(lang);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{dict["business.title"]}</h1>
        <p className="text-sm text-slate-500">{dict["business.subtitle"]}</p>
      </div>
      <BusinessForm lang={lang} initial={user.business} />
    </div>
  );
}
