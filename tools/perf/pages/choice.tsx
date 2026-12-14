import { useState } from 'react'
import { Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectValue } from '@vega-ui/react'
import { Chevron } from './glyphs.tsx'

export const ChoiceSelect = ({ id, options, defaultValue }: { id: string, options: readonly string[], defaultValue: string }) => {
  const [value, setValue] = useState<string | null>(defaultValue)

  return (
    <Select value={value} onChangeValue={setValue}>
      <SelectCombobox id={id}><SelectValue>{value}</SelectValue><SelectIcon><Chevron /></SelectIcon></SelectCombobox>
      <SelectListbox>{options.map((option) => <SelectOption key={option} value={option}>{option}</SelectOption>)}</SelectListbox>
    </Select>
  )
}
