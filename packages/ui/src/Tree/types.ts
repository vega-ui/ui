export type TreeSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {})

export type TreeValue<Multiple extends boolean> = Multiple extends true ? string[] : string | null
