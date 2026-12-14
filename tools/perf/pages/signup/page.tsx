import { useState, type FormEvent } from 'react'
import {
  Button, Checkbox, CheckboxCheckedIcon, CheckboxIndicator, CheckboxInput, Heading, HelperText, Label,
  PasswordField, PasswordFieldHiddenIcon, PasswordFieldInput, PasswordFieldShownIcon, PasswordFieldToggle,
  Select, SelectCombobox, SelectIcon, SelectListbox, SelectOption, SelectValue, Text, TextField, TextFieldInput,
} from '@vega-ui/react'
import { TEAM_SIZES } from '../data.ts'
import { Check, Chevron, Eye, EyeOff } from '../glyphs.tsx'

const FIELDS = [
  { name: 'first', label: 'First name', autoComplete: 'given-name' },
  { name: 'last', label: 'Last name', autoComplete: 'family-name' },
  { name: 'email', label: 'Work email', autoComplete: 'email', type: 'email', hint: 'We send a confirmation link to this address.' },
  { name: 'company', label: 'Company', autoComplete: 'organization' },
]

const PASSWORD_HINT = 'At least 8 characters, with a number or a symbol.'

const errorsOf = (form: HTMLFormElement) => {
  const data = new FormData(form)
  const errors: Record<string, string> = {}
  for (const field of FIELDS) {
    if (String(data.get(field.name)).trim() === '') errors[field.name] = `Enter your ${field.label.toLowerCase()}.`
  }
  if (String(data.get('password')).length < 8) errors.password = 'Use at least 8 characters.'
  return errors
}

const useErrors = () => {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrors(errorsOf(event.currentTarget))
  }
  return { errors, submit }
}

const field = { display: 'grid', gap: 'var(--spacing-3)' } as const

export const SignupVega = () => {
  const { errors, submit } = useErrors()

  return (
    <main style={{ maxWidth: 440, marginInline: 'auto', padding: 'var(--spacing-8)', display: 'grid', gap: 'var(--spacing-10)' }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-2)' }}>
        <Heading as='h1' textStyle='heading-sm'>Create your Northwind account</Heading>
        <Text textStyle='body' style={{ color: 'var(--label-secondary)' }}>Start a free 14-day trial for your team. No card required, cancel any time.</Text>
      </div>
      <form noValidate onSubmit={submit} style={{ display: 'grid', gap: 'var(--spacing-8)' }}>
        {FIELDS.map((item) => (
          <div key={item.name} style={field}>
            <Label htmlFor={item.name}>{item.label}</Label>
            <TextField>
              <TextFieldInput id={item.name} name={item.name} type={item.type} autoComplete={item.autoComplete} aria-invalid={Boolean(errors[item.name])} />
            </TextField>
            {errors[item.name] ? <HelperText invalid>{errors[item.name]}</HelperText> : item.hint && <HelperText>{item.hint}</HelperText>}
          </div>
        ))}
        <div style={field}>
          <Label htmlFor='password'>Password</Label>
          <PasswordField>
            <PasswordFieldInput id='password' name='password' autoComplete='new-password' aria-invalid={Boolean(errors.password)} />
            <PasswordFieldToggle square aria-label='Show password'>
              <PasswordFieldShownIcon><Eye /></PasswordFieldShownIcon>
              <PasswordFieldHiddenIcon><EyeOff /></PasswordFieldHiddenIcon>
            </PasswordFieldToggle>
          </PasswordField>
          <HelperText invalid={Boolean(errors.password)}>{errors.password ?? PASSWORD_HINT}</HelperText>
        </div>
        <div style={field}>
          <Label htmlFor='team'>Team size</Label>
          <Select defaultValue={TEAM_SIZES[1]}>
            <SelectCombobox id='team'>
              <SelectValue />
              <SelectIcon><Chevron /></SelectIcon>
            </SelectCombobox>
            <SelectListbox>
              {TEAM_SIZES.map((size) => <SelectOption key={size} value={size}>{size}</SelectOption>)}
            </SelectListbox>
          </Select>
        </div>
        <Checkbox>
          <CheckboxInput name='terms' />
          <CheckboxIndicator><CheckboxCheckedIcon><Check /></CheckboxCheckedIcon></CheckboxIndicator>
          I agree to the Terms of Service and Privacy Policy
        </Checkbox>
        <Button type='submit' style={{ width: '100%' }}>Create account</Button>
      </form>
    </main>
  )
}

export const SignupNative = () => {
  const { errors, submit } = useErrors()
  const [shown, setShown] = useState(false)

  return (
    <main className='page narrow'>
      <div className='stack-2'>
        <h1>Create your Northwind account</h1>
        <p className='muted'>Start a free 14-day trial for your team. No card required, cancel any time.</p>
      </div>
      <form noValidate onSubmit={submit} className='stack-8'>
        {FIELDS.map((item) => (
          <div key={item.name} className='field'>
            <label htmlFor={item.name}>{item.label}</label>
            <input id={item.name} name={item.name} type={item.type} autoComplete={item.autoComplete} aria-invalid={Boolean(errors[item.name])} />
            {errors[item.name] ? <p className='hint invalid'>{errors[item.name]}</p> : item.hint && <p className='hint'>{item.hint}</p>}
          </div>
        ))}
        <div className='field'>
          <label htmlFor='password'>Password</label>
          <span className='row'>
            <input id='password' name='password' type={shown ? 'text' : 'password'} autoComplete='new-password' aria-invalid={Boolean(errors.password)} />
            <button type='button' className='icon' aria-label='Show password' aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? <EyeOff /> : <Eye />}</button>
          </span>
          <p className={errors.password ? 'hint invalid' : 'hint'}>{errors.password ?? PASSWORD_HINT}</p>
        </div>
        <div className='field'>
          <label htmlFor='team'>Team size</label>
          <select id='team' defaultValue={TEAM_SIZES[1]}>
            {TEAM_SIZES.map((size) => <option key={size}>{size}</option>)}
          </select>
        </div>
        <label className='check'><input type='checkbox' name='terms' />I agree to the Terms of Service and Privacy Policy</label>
        <button type='submit' className='primary wide'>Create account</button>
      </form>
    </main>
  )
}
