import { renderToString } from 'react-dom/server'
import { Hydrated } from '../hydrated.tsx'
import { SignupNative, SignupVega } from './page.tsx'

export const vega = () => renderToString(<Hydrated><SignupVega /></Hydrated>)

export const native = () => renderToString(<Hydrated><SignupNative /></Hydrated>)
