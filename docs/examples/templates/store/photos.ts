export type PhotoFit = 'cover' | 'contain';

export interface Photo {
  id: string
  src: string
  alt: string
  fit?: PhotoFit
  focal?: string
}

export interface PhotoFrame {
  fit: PhotoFit
  focal: string
}

const LIST: Photo[] = [
  { id: 'aura-over-ear', src: new URL('./images/aura-over-ear.jpg', import.meta.url).href, alt: 'Graphite over-ear headphones with cushioned ear cups' },
  { id: 'halo-over-ear', src: new URL('./images/halo-over-ear.jpg', import.meta.url).href, alt: 'Over-ear headphones with a knit headband' },
  { id: 'studio-monitor', src: new URL('./images/studio-monitor.jpg', import.meta.url).href, alt: 'Closed-back studio headphones' },
  { id: 'arc-on-ear', src: new URL('./images/arc-on-ear.jpg', import.meta.url).href, alt: 'Lightweight on-ear headphones' },
  { id: 'pebble-earbuds', src: new URL('./images/pebble-earbuds.jpg', import.meta.url).href, alt: 'Wireless earbuds beside their charging case' },
  { id: 'pebble-sport', src: new URL('./images/pebble-sport.jpg', import.meta.url).href, alt: 'Sport earbuds with wing tips and a charging case' },
  { id: 'column-speaker', src: new URL('./images/column-speaker.jpg', import.meta.url).href, alt: 'Tall cylindrical speaker with a fabric cover' },
  { id: 'orb-mini', src: new URL('./images/orb-mini.jpg', import.meta.url).href, alt: 'Small round speaker' },
  { id: 'trail-portable', src: new URL('./images/trail-portable.jpg', import.meta.url).href, alt: 'Portable speaker with a carry strap' },
  { id: 'platter-turntable', src: new URL('./images/platter-turntable.jpg', import.meta.url).href, alt: 'Turntable with a record on the platter' },
  { id: 'tactile-75', src: new URL('./images/tactile-75.jpg', import.meta.url).href, alt: 'Compact mechanical keyboard' },
  { id: 'retro-98', src: new URL('./images/retro-98.jpg', import.meta.url).href, alt: 'Full-size keyboard with retro keycaps' },
  { id: 'glide-mouse', src: new URL('./images/glide-mouse.jpg', import.meta.url).href, alt: 'Wireless mouse' },
  { id: 'canvas-27', src: new URL('./images/canvas-27.jpg', import.meta.url).href, alt: 'Slim 27-inch display on a stand' },
  { id: 'beam-desk-lamp', src: new URL('./images/beam-desk-lamp.jpg', import.meta.url).href, alt: 'Balanced-arm desk lamp' },
  { id: 'glow-lamp', src: new URL('./images/glow-lamp.jpg', import.meta.url).href, alt: 'Table lamp with a soft shade' },
  { id: 'slate-14', src: new URL('./images/slate-14.jpg', import.meta.url).href, alt: 'Thin 14-inch laptop, half open' },
  { id: 'slate-16-pro', src: new URL('./images/slate-16-pro.jpg', import.meta.url).href, alt: '16-inch laptop, open' },
  { id: 'folio-11', src: new URL('./images/folio-11.jpg', import.meta.url).href, alt: '11-inch tablet with a stylus' },
  { id: 'rangefinder-r1', src: new URL('./images/rangefinder-r1.jpg', import.meta.url).href, alt: 'Compact rangefinder camera' },
  { id: 'prime-35', src: new URL('./images/prime-35.jpg', import.meta.url).href, alt: '35 mm prime lens' },
  { id: 'tele-70-200', src: new URL('./images/tele-70-200.jpg', import.meta.url).href, alt: '70–200 mm telephoto zoom lens' },
  { id: 'pulse-watch', src: new URL('./images/pulse-watch.jpg', import.meta.url).href, alt: 'Smartwatch with a sport band' },
  { id: 'pulse-sport', src: new URL('./images/pulse-sport.jpg', import.meta.url).href, alt: 'Rugged sport smartwatch' },
  { id: 'volt-65w', src: new URL('./images/volt-65w.jpg', import.meta.url).href, alt: 'Compact 65-watt wall charger' },
  { id: 'braid-cable', src: new URL('./images/braid-cable.jpg', import.meta.url).href, alt: 'Coiled braided USB-C cable' },
  { id: 'reserve-20k', src: new URL('./images/reserve-20k.jpg', import.meta.url).href, alt: 'Slim power bank' },
  { id: 'hub-7', src: new URL('./images/hub-7.jpg', import.meta.url).href, alt: 'Seven-port USB hub' },
  { id: 'broken', src: 'data:image/jpeg;base64,AAAA', alt: 'A photo that fails to load' },
];

export const PHOTOS: Record<string, Photo> = Object.fromEntries(LIST.map((photo) => [photo.id, photo]));

export const photoSrc = (id: string) => PHOTOS[id]?.src;

export const photoAlt = (id: string) => PHOTOS[id]?.alt ?? '';

export const photoFrame = (id: string): PhotoFrame => {
  const photo = PHOTOS[id];
  return {
    fit: photo?.fit ?? 'cover',
    focal: photo?.focal ?? '50% 50%',
  };
};
