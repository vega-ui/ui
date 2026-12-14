import type { FormEvent, ReactNode } from 'react'
import {
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  DateField,
  DateFieldInput,
  NumberField,
  NumberFieldInput,
  PhoneField,
  PhoneFieldInput,
  Radio,
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Switch,
  SwitchIndicator,
  SwitchInput,
  TextArea,
  TextField,
  TextFieldInput,
} from '@vega-ui/react'
import { Glyph } from '../glyph.tsx'
import { options, range, type Scenarios } from '../scenario.ts'

const KINDS = ['text', 'number', 'select', 'checkbox', 'switch', 'slider', 'date', 'phone', 'textarea', 'radio'] as const
const FORM_STYLE = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' } as const

type Kind = typeof KINDS[number]

const kindOf = (index: number): Kind => KINDS[index % KINDS.length]

const preventSubmit = (event: FormEvent) => event.preventDefault()

const vegaField = (index: number, choices: string[]): ReactNode => {
  const name = `field-${index}`
  const label = `Field ${index}`
  switch (kindOf(index)) {
    case 'text':
      return <TextField key={index}><TextFieldInput name={name} aria-label={label} defaultValue='Draft' /></TextField>
    case 'number':
      return <NumberField key={index} defaultValue={3}><NumberFieldInput name={name} aria-label={label} /></NumberField>
    case 'select':
      return (
        <Select key={index} defaultValue={choices[0]}>
          <SelectHiddenSelect name={name} />
          <SelectCombobox aria-label={label}>
            <SelectValue placeholder='Choose' />
            <SelectIcon><Glyph /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            {choices.map((choice) => <SelectOption key={choice} value={choice}>{choice}</SelectOption>)}
          </SelectListbox>
        </Select>
      )
    case 'checkbox':
      return (
        <Checkbox key={index}>
          <CheckboxInput name={name} aria-label={label} />
          <CheckboxIndicator><CheckboxCheckedIcon><Glyph /></CheckboxCheckedIcon></CheckboxIndicator>
        </Checkbox>
      )
    case 'switch':
      return <Switch key={index}><SwitchInput name={name} aria-label={label} /><SwitchIndicator /></Switch>
    case 'slider':
      return (
        <Slider key={index} defaultValue={20} style={{ width: 200 }}>
          <SliderTrack><SliderRange /></SliderTrack>
          <SliderThumb><SliderThumbInput name={name} aria-label={label} /><SliderThumbIndicator /></SliderThumb>
        </Slider>
      )
    case 'date':
      return <DateField key={index} format='MM/dd/yyyy'><DateFieldInput name={name} aria-label={label} placeholder='MM/DD/YYYY' /></DateField>
    case 'phone':
      return <PhoneField key={index} country='US'><PhoneFieldInput name={name} aria-label={label} autoComplete='off' /></PhoneField>
    case 'textarea':
      return <TextArea key={index} name={name} aria-label={label} defaultValue='Draft' />
    case 'radio':
      return <Radio key={index} name={`radio-${index % 3}`} value={String(index)} aria-label={label} />
  }
}

const nativeField = (index: number, choices: string[]): ReactNode => {
  const name = `field-${index}`
  const label = `Field ${index}`
  switch (kindOf(index)) {
    case 'text':
      return <input key={index} name={name} aria-label={label} defaultValue='Draft' />
    case 'number':
      return <input key={index} type='number' name={name} aria-label={label} defaultValue={3} />
    case 'select':
      return <select key={index} name={name} aria-label={label} defaultValue={choices[0]}>{choices.map((choice) => <option key={choice}>{choice}</option>)}</select>
    case 'checkbox':
      return <input key={index} type='checkbox' name={name} aria-label={label} />
    case 'switch':
      return <input key={index} type='checkbox' role='switch' name={name} aria-label={label} />
    case 'slider':
      return <input key={index} type='range' name={name} aria-label={label} defaultValue={20} />
    case 'date':
      return <input key={index} type='date' name={name} aria-label={label} />
    case 'phone':
      return <input key={index} type='tel' name={name} aria-label={label} autoComplete='off' />
    case 'textarea':
      return <textarea key={index} name={name} aria-label={label} defaultValue='Draft' />
    case 'radio':
      return <input key={index} type='radio' name={`radio-${index % 3}`} value={String(index)} aria-label={label} />
  }
}

export const scenarios: Scenarios = {
  form: {
    vega: (count) => {
      const choices = options(10)
      return (
        <form data-form onSubmit={preventSubmit} style={FORM_STYLE}>
          {range(count).map((index) => vegaField(index, choices))}
          <button type='reset' data-reset>Reset</button>
          <button type='submit' data-submit>Submit</button>
        </form>
      )
    },
    native: (count) => {
      const choices = options(10)
      return (
        <form data-form onSubmit={preventSubmit} style={FORM_STYLE}>
          {range(count).map((index) => nativeField(index, choices))}
          <button type='reset' data-reset>Reset</button>
          <button type='submit' data-submit>Submit</button>
        </form>
      )
    },
  },
}
