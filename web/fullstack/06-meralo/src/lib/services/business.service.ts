import { getPool } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { mapBusiness, emptyToNull, type BusinessRow } from "@/lib/rows";
import type { Business } from "@/lib/types";
import type { BusinessInput } from "@/lib/validation";

export async function getBusiness(businessId: number): Promise<Business> {
  const [rows] = await getPool().execute<BusinessRow[]>(
    "SELECT * FROM businesses WHERE id = ? LIMIT 1",
    [businessId]
  );
  const row = rows[0];
  if (!row) throw new ApiError(404, "Business not found.");
  return mapBusiness(row);
}

export async function updateBusiness(businessId: number, input: BusinessInput): Promise<Business> {
  await getPool().execute(
    "UPDATE businesses SET name = ?, phone = ?, email = ?, address = ?, logo_url = ? WHERE id = ?",
    [
      input.name,
      input.phone,
      emptyToNull(input.email),
      emptyToNull(input.address),
      emptyToNull(input.logoUrl),
      businessId,
    ]
  );
  return getBusiness(businessId);
}
