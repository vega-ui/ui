import type { ReactNode } from 'react'

const Glyph = ({ children, stroke = 2 }: { children: ReactNode, stroke?: number }) => (
  <svg viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' strokeWidth={stroke} strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>{children}</svg>
)

export const Check = () => <Glyph stroke={4}><path d='M20 6 9 17l-5-5' /></Glyph>
export const Minus = () => <Glyph stroke={4}><path d='M5 12h14' /></Glyph>
export const Chevron = () => <Glyph><path d='m6 9 6 6 6-6' /></Glyph>
export const ChevronLeft = () => <Glyph><path d='m15 18-6-6 6-6' /></Glyph>
export const ChevronRight = () => <Glyph><path d='m9 18 6-6-6-6' /></Glyph>
export const Eye = () => <Glyph><path d='M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z' /><circle cx='12' cy='12' r='3' /></Glyph>
export const EyeOff = () => <Glyph><path d='M9.9 4.2A10 10 0 0 1 12 4c7 0 10 8 10 8a13 13 0 0 1-1.7 2.7M6.6 6.6A13 13 0 0 0 2 12s3 8 10 8a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20' /></Glyph>
export const Dots = () => <Glyph><circle cx='12' cy='12' r='1' /><circle cx='19' cy='12' r='1' /><circle cx='5' cy='12' r='1' /></Glyph>
export const Bell = () => <Glyph><path d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0' /></Glyph>
export const Help = () => <Glyph><circle cx='12' cy='12' r='10' /><path d='M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01' /></Glyph>
export const Gear = () => <Glyph><circle cx='12' cy='12' r='3' /><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z' /></Glyph>
export const Calendar = () => <Glyph><rect x='3' y='4' width='18' height='18' rx='2' /><path d='M16 2v4M8 2v4M3 10h18' /></Glyph>
export const Plus = () => <Glyph><path d='M12 5v14M5 12h14' /></Glyph>
export const Close = () => <Glyph stroke={2.5}><path d='M18 6 6 18M6 6l12 12' /></Glyph>
