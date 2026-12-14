import '../native.css'
import { hydrateRoot } from 'react-dom/client'
import { Hydrated } from '../hydrated.tsx'
import { SettingsNative } from './page.tsx'

hydrateRoot(document.getElementById('app')!, <Hydrated><SettingsNative /></Hydrated>)
