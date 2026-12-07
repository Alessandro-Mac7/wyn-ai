import type { Metadata } from 'next'
import { TurnLink } from '@/components/ui/PageTurn'
import { WynLogo } from '@/components/brand'

export const metadata: Metadata = { title: 'Privacy e condizioni — WYN' }

const SECTIONS: { title: string; text: string[] }[] = [
  {
    title: 'Al tavolo',
    text: [
      'Per farvi consigliare un vino non serve un account e non vi chiediamo nome, email o telefono. Indicate il piatto e quanto volete spendere: queste risposte servono a calcolare la proposta e non vengono salvate.',
      'Se scrivete il piatto a parole vostre, quel testo viene inviato a un servizio di intelligenza artificiale (OpenAI) solo per riconoscere il piatto. Non scriveteci dati personali.',
      'Come ogni sito, i server che ospitano WYN registrano per un tempo limitato dati tecnici della connessione, tra cui l’indirizzo IP, per sicurezza e per limitare gli abusi.',
    ],
  },
  {
    title: 'Ristoratori',
    text: [
      'Di chi gestisce un locale conserviamo l’email di accesso, la password in forma cifrata, i dati del locale e la carta dei vini con prezzi e disponibilità. Servono a far funzionare il servizio e restano finché il locale usa WYN.',
      'Potete chiedere in ogni momento di vedere, correggere o cancellare questi dati scrivendo all’indirizzo qui sotto.',
    ],
  },
  {
    title: 'Cookie',
    text: [
      'WYN usa solo cookie tecnici: quelli che tengono aperta la sessione del ristoratore dopo l’accesso. Non ci sono cookie di profilazione, di pubblicità o di statistica, quindi non c’è nulla da accettare.',
    ],
  },
  {
    title: 'Chi tratta i dati',
    text: [
      'I dati sono ospitati da Vercel (sito) e Supabase (database e accessi), che li trattano per nostro conto; OpenAI riceve soltanto il testo dei piatti scritti a mano.',
      'Per ogni richiesta sui vostri dati: privacy@wyn.app. Potete anche rivolgervi al Garante per la protezione dei dati personali.',
      'Le mappe usano i confini amministrativi dell’ISTAT, pubblicati con licenza CC BY 4.0.',
    ],
  },
  {
    title: 'Condizioni d’uso',
    text: [
      'I consigli di WYN sono suggerimenti di abbinamento. Prezzi e disponibilità sono quelli indicati dal locale, che resta l’unico riferimento per l’ordine.',
      'Le schede dei vini riportano i fatti dichiarati dai produttori; il profilo di gusto e gli abbinamenti sono nostre valutazioni.',
      'Il servizio è pensato per persone maggiorenni. Bevete con moderazione.',
    ],
  },
]

/** Privacy, cookies and terms on one page, written for what the app does today. */
export default function PrivacyPage() {
  return (
    <div className="theme-light min-h-screen bg-background text-foreground">
      <main id="main-content" className="mx-auto max-w-xl px-6 pb-16 pt-5">
        <header className="flex items-center justify-between text-sm text-muted-foreground">
          <WynLogo state="still" className="h-7" />
          <TurnLink href="/" className="underline underline-offset-4">
            Torna all&apos;inizio
          </TurnLink>
        </header>

        <h1 className="mt-12 font-display text-6xl leading-[0.95]">Privacy e condizioni</h1>
        <p className="mt-3 text-sm text-muted-foreground">Aggiornato a dicembre 2026</p>

        {SECTIONS.map((section) => (
          <section key={section.title} className="mt-9">
            <h2 className="font-display text-3xl">{section.title}</h2>
            {section.text.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </main>
    </div>
  )
}
