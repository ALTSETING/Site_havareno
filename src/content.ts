import deliveryPhoto from './assets/delivery-food.webp'
import facadePhoto from './assets/facade.webp'
import homeQuesadilla from './assets/home-quesadilla.webp'
import homeTacos from './assets/home-tacos.webp'
import menuBurrito from './assets/menu-burrito.webp'
import menuQuesadilla from './assets/menu-quesadilla.webp'
import menuTacos from './assets/menu-tacos.webp'

export const restaurant = {
  address: 'Plac Piotra Szembeka 8 · Warszawa',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Havanero+Cuban+Mexican+BBQ+bar&query_place_id=ChIJ2yGbPQDNHkcRdUTTptH4JzY',
}

export const photos = {
  facade: { src: facadePhoto, alt: 'Czerwona fasada restauracji Havanero wieczorem', width: 300, height: 187 },
  delivery: { src: deliveryPhoto, alt: 'Tacos i quesadilla w pudełkach na wynos', width: 376, height: 251 },
}

export const categories = [
  { id: 'all', label: 'Wszystko' },
  { id: 'tacos', label: 'Tacos' },
  { id: 'burrito', label: 'Burrito' },
  { id: 'sides', label: 'Dodatki' },
] as const

export type Category = typeof categories[number]['id']

export type Dish = {
  id: string
  name: string
  category?: Exclude<Category, 'all'>
  photo: string
  homePhoto?: string
  alt: string
}

export const dishes: Dish[] = [
  { id: 'tacos', name: 'Tacos', category: 'tacos', photo: menuTacos, homePhoto: homeTacos, alt: 'Tacos z limonką, cebulą i świeżymi ziołami' },
  { id: 'burrito', name: 'Burrito', category: 'burrito', photo: menuBurrito, alt: 'Przekrojone burrito z fasolą, kukurydzą i pomidorami' },
  { id: 'quesadilla', name: 'Quesadilla', photo: menuQuesadilla, homePhoto: homeQuesadilla, alt: 'Grillowana quesadilla pokrojona w trójkąty' },
]
