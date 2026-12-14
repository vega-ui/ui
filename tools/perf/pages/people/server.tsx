import { renderToString } from 'react-dom/server'
import { Hydrated } from '../hydrated.tsx'
import { PeopleNative, PeopleVega } from './page.tsx'

export const vega = () => renderToString(<Hydrated><PeopleVega /></Hydrated>)

export const native = () => renderToString(<Hydrated><PeopleNative /></Hydrated>)
