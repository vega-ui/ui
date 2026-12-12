# Alert

## Doc Profile

`advanced interactive`

## Summary

`Alert` presents short feedback or status messages with an icon and text that you compose inside it. It is the message-level feedback surface when a `Badge` is too small and a `Card` would be too neutral.

## Imports

```tsx
import {
  Alert,
  AlertContent,
  AlertIcon,
  type AlertProps,
} from '@vega-ui/react';
```

## Exported Types

- `AlertProps`

## Minimal Composition

<!-- example: alert/minimal-composition.tsx -->
```tsx
import {
  Alert,
  AlertContent,
  AlertIcon,
  Text,
} from '@vega-ui/react';
import { CircleCheckIcon } from '@vega-ui/icons';

export default function MinimalComposition() {
  return (
    <Alert variant='success' style={{ width: '100%' }}>
      <AlertIcon><CircleCheckIcon /></AlertIcon>
      <AlertContent>
        <Text>Saved</Text>
        <Text textStyle='body-sm'>Profile updated successfully.</Text>
      </AlertContent>
    </Alert>
  );
}
```
<!-- /example -->

## Your Own Component

The minimal composition above shows the message in place. In an app, compose them once in a file of your own, with your icon set, and import that component everywhere. `MyAlert` passes its props to `Alert` and picks the icon by `variant`: an info sign for info, a check for success, a triangle for warning and a circled mark for error. See [Component recipes](../../recipes.md).

<!-- example: alert/recipe.tsx -->
```tsx
import {
  Alert,
  AlertContent,
  AlertIcon,
  type AlertProps,
  Text,
} from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';
import type { ReactNode } from 'react';

const icons: Record<string, ReactNode> = {
  info: <InfoIcon />,
  success: <CircleCheckIcon />,
  warning: <TriangleAlertIcon />,
  error: <CircleAlertIcon />,
};

export function MyAlert({ variant = 'info', children, ...props }: AlertProps) {
  return (
    <Alert variant={variant} {...props}>
      <AlertIcon>{icons[variant]}</AlertIcon>
      {children}
    </Alert>
  );
}

export default function Recipe() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%' }}>
      <MyAlert>
        <AlertContent>
          <Text>Scheduled maintenance</Text>
          <Text textStyle='body-sm'>The dashboard is read-only on Sunday from 02:00 to 03:00 UTC.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='success'>
        <AlertContent>
          <Text>Domain verified</Text>
          <Text textStyle='body-sm'>Emails from billing@northwind.io now pass SPF and DKIM checks.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='warning'>
        <AlertContent>
          <Text>Storage almost full</Text>
          <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB.</Text>
        </AlertContent>
      </MyAlert>
      <MyAlert variant='error'>
        <AlertContent>
          <Text>Card declined</Text>
          <Text textStyle='body-sm'>Update the card to keep your plan.</Text>
        </AlertContent>
      </MyAlert>
    </div>
  );
}
```
<!-- /example -->

## Required Parts

- `Alert`: root feedback surface

## Optional Parts

Put in `Alert`:

- `AlertIcon` with an icon that matches the variant; it takes the color of the variant and its size from the alert text, and sits in the middle of the first line
- `AlertContent`, the column of text
- `Text` for the title and the message; it takes the color of the variant. The title takes the text style of the alert, `label-lg` by default, and the message sets `textStyle='body-sm'`. An alert without a title sets `textStyle='body-sm'` on itself

## Composition Order

1. `Alert`
2. `AlertIcon`
3. `AlertContent` with the title and the message

## Variants

- Semantic variants: `success`, `error`, `warning`, `info`
- Appearances: `fill`, `surface`
- Compositional variants: with or without icon, with or without title

## Related Docs

- [Anatomy](./anatomy.md)
- [Examples](./examples.md)
- [Patterns](./patterns.md)
- [API](./api.md)
- [Styling](./styling.md)
- [Accessibility](./accessibility.md)
- [Comparison](./comparison.md)
- [Troubleshooting](./troubleshooting.md)

## Edge Cases

- Use a title only when the alert needs stronger hierarchy.
- Keep content short; long-form content belongs elsewhere.
- Match the alert variant to semantics, not just visual color.
- If the content becomes procedural, multi-step, or highly interactive, the right pattern is usually no longer an alert.

## Common Mistakes

- Using alerts for persistent page layout instead of feedback.
- Encoding severity only by color or icon.
- Placing complex workflows into an alert body.
