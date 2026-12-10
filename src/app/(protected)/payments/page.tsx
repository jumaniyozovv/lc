import { PaymentsTable } from "@/features/payments/components/payments-table";

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-sm text-muted-foreground">
          Track monthly student tuition fees, record payments, and monitor
          unpaid balances.
        </p>
      </div>

      <PaymentsTable />
    </div>
  );
}
