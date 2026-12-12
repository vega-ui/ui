# Alert Anatomy

## Overview

`Alert` is a single surface for a short feedback message. Put an `AlertIcon` and an `AlertContent` with your text in it. `Text` inside the alert takes the color of its `variant`, and so does the icon. `textStyle` sets the text style of the alert, `label-lg` by default: the title takes it, and `AlertIcon` takes its size from it, 1.125em, and sits in the middle of the first line.

## Required Parts

### `Alert`

Required. Owns semantic variant and appearance, and lays its children out in a row.

## Optional Parts

A typical message holds:

- `AlertIcon` with an icon that matches the variant, such as an info, warning or check icon from any icon set; the [recipe](./index.md#your-own-component) picks it by `variant` once for the whole app
- `AlertContent`, the column of text that takes the rest of the row
- in it, a title, `Text` that takes the text style of the alert, and supporting copy, `Text` with `textStyle='body-sm'`

## Composition Order

1. `Alert`
2. `AlertIcon`
3. `AlertContent` with the title and the message

## Valid Composition Patterns

<!-- example: alert/variants.tsx -->
```tsx
import { Alert, AlertContent, AlertIcon, Text } from '@vega-ui/react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from '@vega-ui/icons';

export default function Variants() {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-6)', width: '100%', maxWidth: 560 }}>
      <Alert variant='info'>
        <AlertIcon><InfoIcon /></AlertIcon>
        <AlertContent>
          <Text>Scheduled maintenance</Text>
          <Text textStyle='body-sm'>The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='success'>
        <AlertIcon><CircleCheckIcon /></AlertIcon>
        <AlertContent>
          <Text>Domain verified</Text>
          <Text textStyle='body-sm'>Emails from billing@northwind.io will now pass SPF and DKIM checks.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='warning'>
        <AlertIcon><TriangleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Storage almost full</Text>
          <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB. Uploads stop when the limit is reached.</Text>
        </AlertContent>
      </Alert>
      <Alert variant='error' appearance='surface'>
        <AlertIcon><CircleAlertIcon /></AlertIcon>
        <AlertContent>
          <Text>Card declined</Text>
          <Text textStyle='body-sm'>The payment for invoice INV-2048 was declined by the bank. Update the card to keep your plan.</Text>
        </AlertContent>
      </Alert>
    </div>
  );
}
```
<!-- /example -->

## Invalid Composition Patterns

### Alert used as a full-page layout shell

Alerts are feedback messages, not a replacement for page structure.

### Long action-heavy workflow inside the alert

Once the content becomes task-heavy, another pattern is usually a better fit.
