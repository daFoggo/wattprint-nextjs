/** A bill's money and kWh, which cover the same billing cycle. */
export type CycleBill = { amount_total: number; kwh: number }

/**
 * VND per kWh of the running cycle, VAT included: its money over its own kWh. Null before the cycle has kWh.
 * Never divide by the devices' `month_kwh`: it starts on the 1st, the cycle on the billing day.
 */
export function cyclePrice(bill: CycleBill | null | undefined): number | null {
  return bill && bill.kwh > 0 ? bill.amount_total / bill.kwh : null
}
