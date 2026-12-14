import '@vega-ui/theme-core'
import '@vega-ui/react/style.css'
import { hydrateRoot } from 'react-dom/client'
import { Hydrated } from '../hydrated.tsx'
import { SettingsVega } from './page.tsx'

hydrateRoot(document.getElementById('app')!, <Hydrated><SettingsVega /></Hydrated>)
