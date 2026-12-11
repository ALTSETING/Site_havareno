import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bitter/wght.css'
import '@fontsource-variable/roboto-condensed/wght.css'
import { Icon } from './Icons'
import { dishes } from './content'
import { pages, paths, useNavigation, useSwipe } from './navigation'
import { Delivery, Home, Menu } from './pages'
import wordmark from './assets/wordmark.png'
import './styles.css'

const title = 'Havanero · Cuban & Mexican BBQ'

function BrandHeader({ showTagline }: { showTagline: boolean }) {
  return (
    <header className={`brand-header${showTagline ? ' brand-header-home' : ''}`}>
      <a href={paths.home} className="brand-link" aria-label="Havanero – strona główna">
        <img src={wordmark} width="255" height="75" alt="Havanero" />
      </a>
      {showTagline && <p className="brand-tagline">Cuban &amp; Mexican BBQ</p>}
    </header>
  )
}

function useKeyboardVisibility() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    function update() {
      const editing = document.activeElement?.matches('input, textarea')
      setVisible(Boolean(editing && viewport && viewport.scale === 1 && window.innerHeight - viewport.height > 120))
    }
    viewport.addEventListener('resize', update)
    window.addEventListener('focusin', update)
    window.addEventListener('focusout', update)
    return () => {
      viewport.removeEventListener('resize', update)
      window.removeEventListener('focusin', update)
      window.removeEventListener('focusout', update)
    }
  }, [])

  return visible
}

function BottomNav({ active, hidden }: { active: string; hidden: boolean }) {
  return (
    <nav className="bottom-nav" aria-label="Nawigacja główna" hidden={hidden}>
      {pages.map(({ id, label, icon, path }) => (
        <a key={id} href={path} aria-current={id === active ? 'page' : undefined}>
          <Icon name={icon} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}

function App() {
  const { location, navigate, direction, mainRef } = useNavigation()
  const { page, search } = location
  const swipe = useSwipe(page, navigate)
  const keyboardVisible = useKeyboardVisibility()
  const linkedDish = dishes.find(({ id }) => id === new URLSearchParams(search).get('danie'))

  useEffect(() => {
    document.title = page.id === 'home' ? title : `${page.label} · ${title}`
  }, [page])

  function followLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const anchor = (event.target as Element).closest('a')
    if (!anchor || anchor.origin !== window.location.origin || anchor.target || anchor.hash) return
    if (!pages.some(({ path }) => path === anchor.pathname)) return
    event.preventDefault()
    navigate(anchor.pathname + anchor.search)
  }

  return (
    <div className="site-shell" onClick={followLink}>
      <a className="skip-link" href="#content">Przejdź do treści</a>
      <BrandHeader showTagline={page.id === 'home'} />
      <main id="content" ref={mainRef} tabIndex={-1} className={`page page-${page.id}`} {...swipe}>
        <div key={page.id} className="page-content" data-direction={Math.sign(direction)}>
          {page.id === 'home' && <Home />}
          {page.id === 'menu' && <Menu linkedDish={linkedDish} clearLinkedDish={() => navigate(paths.menu, true)} />}
          {page.id === 'delivery' && <Delivery />}
        </div>
      </main>
      <BottomNav active={page.id} hidden={keyboardVisible} />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
