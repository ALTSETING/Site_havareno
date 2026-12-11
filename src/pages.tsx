import { useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent, ReactNode } from 'react'
import { categories, dishes, photos, restaurant } from './content'
import type { Category, Dish } from './content'
import { Icon } from './Icons'
import { paths } from './navigation'

export function Home() {
  return (
    <>
      <img className="hero-photo facade-photo" {...photos.facade} fetchPriority="high" />
      <header className="home-intro">
        <h1>Dobry wieczór.<br />Dobry smak.</h1>
        <p className="home-lead">Kuba i Meksyk przy jednym stole.</p>
        <p className="home-invitation">Wpadnij z bliskimi. Zostań na dłużej.</p>
      </header>
      <section className="home-selection" aria-labelledby="selection-title">
        <h2 id="selection-title">Na mały i duży apetyt</h2>
        <div className="dish-grid">
          {dishes.filter((dish) => dish.homePhoto).map((dish) => (
            <a className="dish-card" href={`${paths.menu}?danie=${dish.id}`} key={dish.id}>
              <img src={dish.homePhoto} alt={dish.alt} width="184" height="112" loading="lazy" />
              <span>{dish.name}</span>
            </a>
          ))}
        </div>
      </section>
      <footer className="home-footer">
        <a className="address" href={restaurant.mapsUrl}>
          <Icon name="pin" />
          {restaurant.address}
        </a>
        <p className="photo-note">Zdjęcia potraw mają charakter poglądowy.</p>
      </footer>
    </>
  )
}

function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  function dismiss() {
    ref.current?.close()
    onClose()
  }

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])

  return (
    <dialog ref={ref} className="detail-dialog" aria-labelledby="dialog-title" onCancel={(event) => {
      event.preventDefault()
      dismiss()
    }}>
      <form method="dialog" onSubmit={(event) => {
        event.preventDefault()
        dismiss()
      }}>
        <button className="close-dialog" type="submit" aria-label="Zamknij"><Icon name="close" /></button>
      </form>
      <h2 id="dialog-title">{title}</h2>
      {children}
    </dialog>
  )
}

export function Menu({ linkedDish, clearLinkedDish }: { linkedDish: Dish | undefined; clearLinkedDish: () => void }) {
  const [category, setCategory] = useState<Category>('all')
  const [details, setDetails] = useState<Dish | 'full' | null>(null)
  const visibleDishes = category === 'all' ? dishes : dishes.filter((dish) => dish.category === category)
  const dialog = details ?? linkedDish

  function openDetails(event: MouseEvent<HTMLButtonElement>, value: Dish | 'full') {
    event.currentTarget.focus({ preventScroll: true })
    setDetails(value)
  }

  function closeDetails() {
    setDetails(null)
    if (linkedDish) clearLinkedDish()
  }

  return (
    <>
      <header className="menu-intro">
        <h1>Menu</h1>
        <p>Znajdź swój smak.</p>
      </header>
      <div className="categories" role="group" aria-label="Kategorie menu">
        {categories.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>
        ))}
      </div>
      <p className="sr-only" role="status">{visibleDishes.length ? `Liczba pozycji: ${visibleDishes.length}` : 'Brak pozycji w tej kategorii.'}</p>
      {visibleDishes.length ? (
        <ul className="menu-list">
          {visibleDishes.map((dish) => (
            <li key={dish.id}>
              <button className="menu-item" type="button" onClick={(event) => openDetails(event, dish)} aria-haspopup="dialog">
                <img src={dish.photo} alt={dish.alt} aria-hidden="true" width="161" height="111" loading="lazy" />
                <span className="menu-item-text">
                  <span className="menu-item-name">{dish.name}</span>{' '}
                  <span className="menu-item-action">Zobacz szczegóły <Icon name="arrow" /></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="empty-menu">Brak pozycji w tej kategorii.</p>}
      <div className="menu-footer">
        <button className="arrow-link" type="button" aria-haspopup="dialog" onClick={(event) => openDetails(event, 'full')}>Pełne menu <Icon name="arrow" /></button>
        {visibleDishes.length > 0 && <p className="photo-note">Zdjęcia potraw mają charakter poglądowy.</p>}
      </div>
      {dialog && (
        <Dialog title={dialog === 'full' ? 'Pełne menu' : dialog.name} onClose={closeDetails}>
          {dialog === 'full' ? (
            <p>Pełne menu pojawi się po potwierdzeniu przez restaurację.</p>
          ) : (
            <>
              <img className="detail-photo" src={dialog.photo} alt={dialog.alt} width="161" height="111" />
              <p>Zdjęcie poglądowe. Szczegóły dania pojawią się po potwierdzeniu menu.</p>
            </>
          )}
        </Dialog>
      )}
    </>
  )
}

const deliveryNotice = 'To wersja demonstracyjna. Zamówienia z dostawą nie są jeszcze aktywne.'

function DeliveryForm() {
  const [notice, setNotice] = useState('')

  function checkDelivery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.currentTarget.reset()
    setNotice(deliveryNotice)
  }

  return (
    <form className="delivery-form" onSubmit={checkDelivery}>
      <p className="form-hint" id="address-hint">Wersja demonstracyjna. Użyj przykładowego adresu.</p>
      <label className="delivery-field">
        <Icon name="pin" />
        <span className="sr-only">Adres dostawy</span>
        <input type="text" placeholder="Wpisz adres dostawy" aria-describedby="address-hint" autoComplete="off" required maxLength={160} onChange={() => setNotice('')} />
      </label>
      <button className="primary-button" type="submit">Sprawdź dostawę</button>
      <p className="delivery-status" role="status">{notice}</p>
    </form>
  )
}

export function Delivery() {
  return (
    <>
      <header className="delivery-intro">
        <p className="eyebrow">Dostawa</p>
        <h1>Havanero<br />u Ciebie.</h1>
      </header>
      <img className="hero-photo delivery-photo" {...photos.delivery} fetchPriority="high" />
      <p className="delivery-lead">Na spokojny wieczór w domu.</p>
      <DeliveryForm />
      <div className="delivery-footer">
        <a className="arrow-link" href={paths.menu}>Zobacz menu <Icon name="arrow" /></a>
      </div>
    </>
  )
}
