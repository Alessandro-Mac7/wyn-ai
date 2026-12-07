/** The greeting for the hour of day in Italy: "Buongiorno" until six in the evening. */
export function greetingAt(date: Date): 'Buongiorno' | 'Buonasera' {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Rome' }).format(date)
  )
  return hour >= 5 && hour < 18 ? 'Buongiorno' : 'Buonasera'
}
