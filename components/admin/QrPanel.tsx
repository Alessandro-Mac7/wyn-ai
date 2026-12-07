'use client'

import { useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Button } from '@/components/ui/button'
import { SidePanel } from '@/components/ui/side-panel'
import { WynLogo, WynRing } from '@/components/brand'
import { BRAND } from '@/lib/brand/geometry'
import { copyToClipboard, downloadQrCode, getVenueChatUrl } from '@/lib/qr-utils'

interface QrPanelProps {
  open: boolean
  onClose: () => void
  venue: { slug: string; name: string }
}

/** The venue's QR code, shown as it goes on the table: inside the ring. */
export function QrPanel({ open, onClose, venue }: QrPanelProps) {
  const url = getVenueChatUrl(venue.slug)
  const holder = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)

  const download = () => {
    const canvas = holder.current?.querySelector('canvas')
    if (canvas) downloadQrCode(canvas, venue.slug)
  }

  const copy = async () => {
    if (!(await copyToClipboard(url))) return
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Il QR da tavolo"
      description="I clienti lo inquadrano e scelgono il vino dalla vostra carta."
      footer={
        <>
          <Button onClick={download}>Scarica il codice</Button>
          <Button variant="outline" onClick={copy} aria-live="polite">
            {copied ? 'Link copiato' : 'Copia il link'}
          </Button>
        </>
      }
    >
      <div className="mx-auto flex max-w-xs flex-col items-center gap-4 rounded-lg bg-background px-6 py-8 text-center">
        <div ref={holder} className="relative grid h-60 w-60 place-items-center">
          <WynRing state="still" tone="red" className="absolute inset-0 h-full w-full" />
          {/* High-resolution canvas, shown small: the download stays sharp in print. */}
          <QRCodeCanvas
            value={url}
            size={720}
            level="M"
            fgColor={BRAND.uvaNera}
            bgColor={BRAND.carta}
            style={{ width: 108, height: 108 }}
            className="relative"
          />
        </div>
        <p className="font-display text-2xl leading-tight">Inquadra, scegliamo il vino insieme</p>
        <p className="text-sm text-muted-foreground">{venue.name}</p>
        <WynLogo state="still" className="h-6" />
      </div>
      <p className="mt-4 break-all text-center text-xs text-muted-foreground">{url}</p>
    </SidePanel>
  )
}
