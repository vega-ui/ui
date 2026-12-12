export type TreeSize = 'sm' | 'md' | 'lg' | (string & {})

export type TreeValue<Multiple extends boolean> = Multiple extends true ? string[] : string | null
