import '../native.css'
import { hydrateRoot } from 'react-dom/client'
import { Hydrated } from '../hydrated.tsx'
import { SignupNative } from './page.tsx'

hydrateRoot(document.getElementById('app')!, <Hydrated><SignupNative /></Hydrated>)
