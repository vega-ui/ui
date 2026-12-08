import { ColorSwatchPicker, ColorSwatchPickerItem, HelperText, Label } from '@vega-ui/react';

const CALENDARS: Record<string, string> = {
  '#ff3b30': 'Work',
  '#007aff': 'Family',
};

const COLORS = [
  ['#ff3b30', 'Red'],
  ['#ff9500', 'Orange'],
  ['#ffcc00', 'Yellow'],
  ['#34c759', 'Green'],
  ['#007aff', 'Blue'],
  ['#af52de', 'Purple'],
] as const;

export default function ColorsAlreadyInUse() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4)', width: '100%', maxWidth: 320 }}>
      <Label id='shared-calendar-color'>Color of “Book club”</Label>
      <ColorSwatchPicker aria-labelledby='shared-calendar-color' aria-describedby='shared-calendar-hint' name='calendarColor' size='sm' defaultValue='#34c759'>
        {COLORS.map(([color, name]) => {
          const usedBy = CALENDARS[color];

          return (
            <ColorSwatchPickerItem
              key={color}
              value={color}
              disabled={usedBy !== undefined}
              aria-label={usedBy ? `${name}, used by ${usedBy}` : name}
            />
          );
        })}
      </ColorSwatchPicker>
      <HelperText id='shared-calendar-hint'>Red and blue are taken by your Work and Family calendars.</HelperText>
    </div>
  );
}
