export type TokenSize = 'sm' | 'md' | 'lg'

export type TokenSelection = 'none' | 'single' | 'multiple'

export type TokenGroupValue<Selection extends TokenSelection = 'none'> = Selection extends 'multiple' ? string[] : string | null
