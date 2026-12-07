import { redirect } from 'next/navigation'
import { getVenueBySlug } from '@/lib/supabase'
import { canDescribeDishes } from '@/lib/pairing/describe-dish'
import { getKitchen } from '@/lib/pairing/kitchen'
import { getVenueList } from '@/lib/registry/venue-wines'
import { TableFlow } from '@/components/table/TableFlow'

interface TablePageProps {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'

/** The guided choice at the table: from the dish to three bottles of this venue's list. */
export default async function TablePage({ params }: TablePageProps) {
  const { slug } = await params
  const venue = slug ? await getVenueBySlug(slug) : null
  if (!venue) redirect('/')

  const kitchen = await getKitchen(venue)
  const list = await getVenueList(venue.id, kitchen.flatMap((group) => group.dishes))
  return <TableFlow slug={venue.slug} venueName={venue.name} kitchen={kitchen} wines={list.map((entry) => entry.wine)} freeText={canDescribeDishes()} />
}
