'use client'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { MonthlyBillingItem } from '@/features/payments/types'
import { CreditCard, History, MoreHorizontal } from 'lucide-react'

interface PaymentRowActionsProps {
  item: MonthlyBillingItem
  onRecordPayment: (item: MonthlyBillingItem) => void
  onViewHistory: (item: MonthlyBillingItem) => void
}

export function PaymentRowActions({
  item,
  onRecordPayment,
  onViewHistory,
}: PaymentRowActionsProps) {
  const canPay = item.remainingAmount > 0

  return (
    <div
      className="flex items-center justify-end gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      {canPay && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => onRecordPayment(item)}
        >
          <CreditCard className="mr-1.5 h-3.5 w-3.5" />
          Mark Paid
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Open actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canPay && (
            <DropdownMenuItem onClick={() => onRecordPayment(item)}>
              <CreditCard className="mr-2 h-4 w-4" />
              Record Payment
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => onViewHistory(item)}>
            <History className="mr-2 h-4 w-4" />
            Payment History ({item.payments.length})
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}