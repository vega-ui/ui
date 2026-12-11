# CheckboxCard Accessibility

## Labeling

- The root is a `<label>`, so like a native label the whole card text, title and description together, is the accessible name of the checkbox.
- Every part inside the card renders a `<span>`: a label holds phrasing content only. `CheckboxCardTitle` is not a heading, so the cards add nothing to heading navigation. Put a heading above the group of cards when the group needs one.
- For a short name with the description announced separately, point `aria-labelledby` of `CheckboxCardControlInput` at the title and `aria-describedby` at the description:

```tsx
import { useId } from 'react';
import {
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxCheckedIcon,
  CheckboxIndicator,
} from '@vega-ui/react';
import { CheckIcon } from '@vega-ui/icons';

function BackupsCard() {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <CheckboxCard>
      <CheckboxCardContent>
        <CheckboxCardTitle id={titleId}>Daily backups</CheckboxCardTitle>
        <CheckboxCardDescription id={descriptionId}>Snapshots are kept for 30 days.</CheckboxCardDescription>
      </CheckboxCardContent>
      <CheckboxCardControl>
        <CheckboxCardControlInput name='backups' aria-labelledby={titleId} aria-describedby={descriptionId} />
        <CheckboxIndicator>
          <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
        </CheckboxIndicator>
      </CheckboxCardControl>
    </CheckboxCard>
  );
}
```

## Keyboard Behavior

<!-- AUTO-GENERATED:KEYBOARD:start -->
| Key | Action |
| --- | --- |
| <kbd>Space</kbd> | Checks or unchecks the focused card. The whole card is one native checkbox. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> | Moves the focus to the next or previous card. Each card is its own tab stop. |
<!-- AUTO-GENERATED:KEYBOARD:end -->

- The whole card should remain understandable when focused through the actual checkbox control.

## Focus Behavior

- Focus should remain visible on the interactive card surface or control.
- Disabled cards should not appear focusable.

## Screen Reader Semantics

- The final semantics are checkbox semantics, not generic card semantics.
- `indeterminate` should remain perceivable as a mixed state.

## Accessibility Risks

- making only the visual indicator discoverable while the surrounding content feels inert
- using checkbox cards for single-select flows
- hiding the checkbox meaning behind decorative marketing content
