import { redirect } from "next/navigation";
import CustomersClient from "@/components/CustomersClient";
import { getCurrentUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { listCustomers } from "@/lib/services/customer.service";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const lang = getLang();
  const customers = await listCustomers(user.business.id);

  return <CustomersClient lang={lang} initial={customers} />;
}
