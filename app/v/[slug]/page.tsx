import { redirect } from 'next/navigation'
import { getVenueBySlug } from '@/lib/supabase'
import { greetingAt } from '@/lib/greeting'
import { VenueWelcome } from './VenueWelcome'

interface VenuePageProps {
  params: Promise<{ slug: string }>
}

/** Where the table's QR code lands: the ring greets the guest by the venue's name. */
export default async function VenuePage({ params }: VenuePageProps) {
  const { slug } = await params
  const venue = slug ? await getVenueBySlug(slug) : null

  if (!venue) {
    redirect(`/chat?venue_error=${encodeURIComponent(slug ?? '')}`)
  }

  return <VenueWelcome slug={venue.slug} venueName={venue.name} greeting={greetingAt(new Date())} />
}
