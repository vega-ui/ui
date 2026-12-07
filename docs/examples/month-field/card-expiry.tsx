import { HelperText, Label, MonthField, MonthFieldInput } from '@vega-ui/react';

const thisMonth = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
};

export default function CardExpiry() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-3)', width: '100%', maxWidth: 160 }}>
      <Label htmlFor='card-expiry'>Expiry date</Label>
      <MonthField format='MM/yy' separator='/' min={thisMonth()}>
        <MonthFieldInput id='card-expiry' name='expiry' autoComplete='cc-exp' placeholder='mm/yy' aria-describedby='card-expiry-hint' />
      </MonthField>
      <HelperText id='card-expiry-hint'>As printed on the card.</HelperText>
    </div>
  );
}
