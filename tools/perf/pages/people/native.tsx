import '../native.css'
import { hydrateRoot } from 'react-dom/client'
import { Hydrated } from '../hydrated.tsx'
import { PeopleNative } from './page.tsx'

hydrateRoot(document.getElementById('app')!, <Hydrated><PeopleNative /></Hydrated>)
