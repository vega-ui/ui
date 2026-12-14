export const TEAM_SIZES = ['Just me', '2–10 people', '11–50 people', '51–200 people', '201–1000 people', 'More than 1000']

export const LANGUAGES = ['English', 'Deutsch', 'Español', 'Français', 'Italiano', 'Nederlands', 'Polski', 'Português', 'Svenska', 'Türkçe', '日本語', '한국어']

export const TIMEZONES = [
  'Pacific/Honolulu', 'America/Anchorage', 'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'America/Halifax',
  'America/Sao_Paulo', 'America/Buenos_Aires', 'Atlantic/Azores', 'Europe/London', 'Europe/Dublin', 'Europe/Lisbon', 'Europe/Paris', 'Europe/Berlin',
  'Europe/Madrid', 'Europe/Rome', 'Europe/Amsterdam', 'Europe/Stockholm', 'Europe/Warsaw', 'Europe/Athens', 'Europe/Helsinki', 'Europe/Istanbul',
  'Africa/Cairo', 'Africa/Johannesburg', 'Africa/Lagos', 'Africa/Nairobi', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Dhaka', 'Asia/Bangkok',
  'Asia/Singapore', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Seoul', 'Asia/Tokyo', 'Australia/Perth', 'Australia/Sydney', 'Pacific/Auckland',
]

export const NOTIFICATIONS = [
  { name: 'mentions', label: 'Mentions', description: 'When someone mentions you in a comment.', checked: true },
  { name: 'assigned', label: 'Assigned tasks', description: 'When a task is assigned to you.', checked: true },
  { name: 'digest', label: 'Weekly digest', description: 'A summary of project activity every Monday.', checked: false },
  { name: 'releases', label: 'Product updates', description: 'New features and improvements.', checked: false },
  { name: 'billing', label: 'Billing alerts', description: 'Invoices, failed payments and plan changes.', checked: true },
  { name: 'security', label: 'Security alerts', description: 'New sign-ins and changed passwords.', checked: true },
]

export const ACCOUNT_ACTIONS = ['Profile', 'Billing', 'Keyboard shortcuts', 'Sign out']

export const ROW_ACTIONS = ['View profile', 'Change role', 'Reset password', 'Remove from workspace']

export const ROLES = ['Admin', 'Editor', 'Viewer', 'Billing'] as const

export const ALL_ROLES = 'All roles'

export const STATUSES = ['Active', 'Invited', 'Suspended'] as const

const FIRST_NAMES = ['Elena', 'Omar', 'Lena', 'Kenji', 'Ana', 'Tom', 'Priya', 'Jonas', 'Sara', 'Lucas', 'Mia', 'Noah', 'Aiko', 'Mateo', 'Nora', 'Ivan', 'Zoe', 'Hugo', 'Leila', 'Arjun']
const LAST_NAMES = ['Moreau', 'Haddad', 'Fischer', 'Watanabe', 'Souza', 'Becker', 'Nair', 'Berg', 'Rossi', 'Silva', 'Novak', 'Khan', 'Tanaka', 'Garcia', 'Larsen', 'Petrov', 'Dubois', 'Costa', 'Sato', 'Mehta']
const LAST_ACTIVE = ['Now', '5 min ago', '1 hour ago', 'Yesterday', '2 days ago', 'Last week', 'Oct 21', 'Sep 3']

export interface User {
  id: number
  name: string
  email: string
  role: typeof ROLES[number]
  status: typeof STATUSES[number]
  lastActive: string
}

const statusOf = (index: number) => {
  if (index % 7 === 0) return STATUSES[2]
  if (index % 5 === 0) return STATUSES[1]
  return STATUSES[0]
}

export const USERS: User[] = Array.from({ length: 1000 }, (_, index) => {
  const first = FIRST_NAMES[index % FIRST_NAMES.length]
  const last = LAST_NAMES[(index * 7 + Math.floor(index / 20)) % LAST_NAMES.length]
  return {
    id: index + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}${index}@northwind.io`.toLowerCase(),
    role: ROLES[(index * 3) % ROLES.length],
    status: statusOf(index),
    lastActive: LAST_ACTIVE[(index * 5) % LAST_ACTIVE.length],
  }
})

export const PAGE_SIZE = 200

export const initialsOf = (name: string) => name.split(' ').map((part) => part[0]).join('').slice(0, 2)
