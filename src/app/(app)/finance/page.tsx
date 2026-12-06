import type { JSX } from "react";
import { requireSession } from "@/auth/session";
import { FinanceWorkspace } from "@/finance/finance-workspace";
import { listRecurringBills, listTransactions } from "@/finance/queries";
import { now, toJakartaDateKey } from "@/lib/time";

export const instant = false;

export default async function FinancePage(): Promise<JSX.Element> {
  const [{ user }, transactions, bills] = await Promise.all([
    requireSession(),
    listTransactions(),
    listRecurringBills(),
  ]);

  const todayDateKey = toJakartaDateKey(now());
  const initialMonthKey = todayDateKey.slice(0, 7);

  const phone = (user.user_metadata?.phone as string | undefined) || process.env.OWNER_PHONE || "";
  const name =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "User";

  return (
    <FinanceWorkspace
      initialMonthKey={initialMonthKey}
      todayDateKey={todayDateKey}
      transactions={transactions}
      bills={bills}
      user={{ name, email: user.email ?? "", phone }}
    />
  );
}
