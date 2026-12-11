import { useLayoutEffect, useRef, useState } from 'react'
import type { TouchEvent } from 'react'

const base = `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/`
const routeSuffix = base === '/' ? '' : '/'

export const paths = {
  delivery: `${base}dostawa${routeSuffix}`,
  home: base,
  menu: `${base}menu${routeSuffix}`,
}

export const pages = [
  { id: 'delivery', path: paths.delivery, label: 'Dostawa', icon: 'bag' },
  { id: 'home', path: paths.home, label: 'Start', icon: 'home' },
  { id: 'menu', path: paths.menu, label: 'Menu QR', icon: 'qr' },
] as const

type Page = typeof pages[number]
type Location = { page: Page; search: string }

function readLocation(): Location {
  const path = window.location.pathname.replace(/\/$/, '')
  return {
    page: pages.find((page) => page.path.replace(/\/$/, '') === path) ?? pages[1],
    search: window.location.search,
  }
}

export function useNavigation() {
  const [location, setLocation] = useState(readLocation)
  const [direction, setDirection] = useState(0)
  const current = useRef(location)
  const positions = useRef(new Map<Page['id'], number>())
  const mainRef = useRef<HTMLElement>(null)
  const previousPage = useRef(location.page)

  function syncLocation() {
    const next = readLocation()
    const previous = current.current
    if (previous.page !== next.page) {
      positions.current.set(previous.page.id, window.scrollY)
      setDirection(pages.indexOf(next.page) - pages.indexOf(previous.page))
    }
    current.current = next
    setLocation(next)
  }

  function navigate(url: string, replace = false) {
    if (url === window.location.pathname + window.location.search) return
    if (replace) history.replaceState(null, '', url)
    else history.pushState(null, '', url)
    syncLocation()
  }

  useLayoutEffect(() => {
    const savedRestoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    window.addEventListener('popstate', syncLocation)
    return () => {
      history.scrollRestoration = savedRestoration
      window.removeEventListener('popstate', syncLocation)
    }
  }, [])

  useLayoutEffect(() => {
    if (previousPage.current === location.page) return
    previousPage.current = location.page
    window.scrollTo(0, positions.current.get(location.page.id) ?? 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [location.page])

  return { location, navigate, direction, mainRef }
}

export function useSwipe(page: Page, navigate: (url: string) => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null)

  return {
    onTouchStart(event: TouchEvent<HTMLElement>) {
      start.current = null
      const target = event.target as Element
      const touch = event.touches[0]
      if (event.touches.length !== 1 || target.closest('a, button, label, input, textarea, select, [contenteditable], dialog, [data-no-swipe]')) return
      if (touch.clientX < 24 || touch.clientX > window.innerWidth - 24) return
      start.current = { id: touch.identifier, x: touch.clientX, y: touch.clientY }
    },
    onTouchMove(event: TouchEvent<HTMLElement>) {
      const origin = start.current
      if (!origin) return
      const touch = event.touches[0]
      if (event.touches.length !== 1 || (Math.abs(touch.clientY - origin.y) > 16 && Math.abs(touch.clientY - origin.y) >= Math.abs(touch.clientX - origin.x))) {
        start.current = null
      }
    },
    onTouchEnd(event: TouchEvent<HTMLElement>) {
      const origin = start.current
      start.current = null
      if (!origin || event.touches.length > 0) return
      const touch = Array.from(event.changedTouches).find(({ identifier }) => identifier === origin.id)
      if (!touch) return
      const dx = touch.clientX - origin.x
      const dy = touch.clientY - origin.y
      if (Math.abs(dx) < 60 || Math.abs(dx) < 1.4 * Math.abs(dy)) return
      const next = pages[pages.indexOf(page) - Math.sign(dx)]
      if (next) navigate(next.path)
    },
    onTouchCancel() {
      start.current = null
    },
  }
}
