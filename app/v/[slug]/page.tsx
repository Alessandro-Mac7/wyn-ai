import { redirect } from 'next/navigation'
import { getVenueBySlug } from '@/lib/supabase'
import { greetingAt, skyAt } from '@/lib/greeting'
import { VenueWelcome } from './VenueWelcome'

interface VenuePageProps {
  params: Promise<{ slug: string }>
}

/** Where the table's QR code lands: Wyn greets the guest by the hour and signs with the venue's name. */
export default async function VenuePage({ params }: VenuePageProps) {
  const { slug } = await params
  const venue = slug ? await getVenueBySlug(slug) : null

  if (!venue) {
    redirect('/')
  }

  const now = new Date()
  return <VenueWelcome slug={venue.slug} venueName={venue.name} greeting={greetingAt(now)} sky={skyAt(now)} />
}
