import { redirect } from "next/navigation";
import QuotationForm from "@/components/QuotationForm";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { listCustomers } from "@/lib/services/customer.service";
import { addDays, toDateInput } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function NewQuotationPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();
  const customers = await listCustomers(user.business.id);
  const today = toDateInput();

  return (
    <QuotationForm
      lang={lang}
      business={user.business}
      customers={customers}
      mode="create"
      defaultIssueDate={today}
      defaultValidUntil={addDays(today, 14)}
    />
  );
}
