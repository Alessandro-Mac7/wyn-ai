/** The hour of day in Italy, 0 to 23. */
function romeHour(date: Date): number {
  return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Rome' }).format(date))
}

/** The greeting for the hour of day in Italy: it follows the table, from lunch to the aperitivo to dinner. */
export function greetingAt(date: Date): string {
  const hour = romeHour(date)
  if (hour < 5 || hour >= 20) return 'Buonasera'
  if (hour < 12) return 'Buongiorno'
  if (hour < 15) return 'Buon pranzo'
  if (hour < 18) return 'Buon pomeriggio'
  return 'Buon aperitivo'
}

/** How far the day has gone, 0 at noon or before and 1 from nine in the evening: where Wyn stands in the sky of the welcome. */
export function skyAt(date: Date): number {
  const hour = romeHour(date)
  if (hour < 5) return 1
  return Math.min(1, Math.max(0, (hour - 12) / 9))
}
