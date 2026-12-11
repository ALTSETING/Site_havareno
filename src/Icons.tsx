export type IconName = 'bag' | 'home' | 'qr' | 'pin' | 'arrow' | 'close'

export function Icon({ name }: { name: IconName }) {
  const paths = {
    bag: <><rect x="3.5" y="7.5" width="17" height="14" rx="2.3" /><path d="M8.2 10V5.8a3.8 3.8 0 0 1 7.6 0V10" /></>,
    home: <><path d="m1.9 11.6 10.1-9 10.1 9M4.6 9.4v11.9h5.2v-6.2h4.4v6.2h5.2V9.4" className="home-outline" /><path d="m12 1.8 11 9.6-1.6 1.8-2.1-1.8v10h-5.2v-6.2H9.9v6.2H4.7v-10l-2.1 1.8L1 11.4z" className="home-filled" /></>,
    qr: <><rect x="3" y="3" width="6.4" height="6.4" rx=".5" /><rect x="14.6" y="3" width="6.4" height="6.4" rx=".5" /><rect x="3" y="14.6" width="6.4" height="6.4" rx=".5" /><path d="M14.7 14.7h2.9v2.9h3.3v3.3M14.7 20.9v-1.6m6.2-4.6v.6" /></>,
    pin: <><path d="M20 9.8c0 5.3-8 12-8 12S4 15.1 4 9.8a8 8 0 1 1 16 0Z" /><circle cx="12" cy="9.8" r="2.5" /></>,
    arrow: <path d="M3 12h17M14 6l6 6-6 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}
