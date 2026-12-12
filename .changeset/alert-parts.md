---
"@vega-ui/react": major
---

- **Breaking:** `AlertMain`, `AlertTitle`, their props types and `useAlertContext` are removed, and `AlertContent` is now the column of text instead of the message text:

  ```tsx
  <Alert variant='warning'>
    <AlertIcon><TriangleAlertIcon /></AlertIcon>
    <AlertContent>
      <Text>Storage almost full</Text>
      <Text textStyle='body-sm'>You have used 46.2 GB of 50 GB.</Text>
    </AlertContent>
  </Alert>
  ```

  Replace `AlertMain` with `AlertContent`, `AlertTitle` with `Text`, and the old `AlertContent` with `<Text textStyle='body-sm'>`. Read `variant` and `appearance` from your own props instead of `useAlertContext`.
- `Alert` takes `textStyle`, the text style of its content, `label-lg` by default. The title takes it without a style of its own, and `AlertIcon` takes its size from it, 1.125em instead of the `md` token, and sits in the middle of the first line at any text style. An alert without a title sets `textStyle='body-sm'`.
- `AlertIcon` does not shrink next to long text, and `AlertContent` can shrink below its content, so long words wrap inside the alert.
- `Alert` has a fixed padding of 16px by 20px instead of one that grows with the viewport width from 12px by 24px to 16px by 28px, so an alert in a narrow column on a wide screen is no longer padded more than one on a phone.
