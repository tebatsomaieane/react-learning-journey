import { notFound, redirect } from "next/navigation";
import QuotationForm from "@/components/QuotationForm";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { listCustomers } from "@/lib/services/customer.service";
import { getQuotation } from "@/lib/services/quotation.service";

export const dynamic = "force-dynamic";

export default async function EditQuotationPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const quotation = await getQuotation(user.business.id, id);
  if (!quotation) notFound();

  const lang = getLang();
  const customers = await listCustomers(user.business.id);

  return (
    <QuotationForm
      lang={lang}
      business={user.business}
      customers={customers}
      mode="edit"
      initial={quotation}
      defaultIssueDate={quotation.issueDate}
      defaultValidUntil={quotation.validUntil}
    />
  );
}
