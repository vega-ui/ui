export interface PageActions {
  open: (id: string) => void
  add: (parentId: string | null) => void
  rename: (id: string, title: string) => void
  duplicate: (id: string) => void
  move: (id: string, parentId: string | null) => void
  trash: (id: string) => void
  restore: (id: string) => void
  destroy: (id: string) => void
  toggleFavorite: (id: string) => void
}

export interface Notice {
  text: string
  actionLabel?: string
  action?: () => void
}

export type Notify = (notice: Notice) => void;
