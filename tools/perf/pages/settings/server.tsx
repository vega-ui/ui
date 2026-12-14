import { renderToString } from 'react-dom/server'
import { Hydrated } from '../hydrated.tsx'
import { SettingsNative, SettingsVega } from './page.tsx'

export const vega = () => renderToString(<Hydrated><SettingsVega /></Hydrated>)

export const native = () => renderToString(<Hydrated><SettingsNative /></Hydrated>)
