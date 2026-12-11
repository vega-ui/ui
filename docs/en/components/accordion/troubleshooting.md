# Accordion Troubleshooting

## Only The Icon Feels Clickable

### Symptom

Users try to click the row, but only the icon appears to react like the trigger.

### Likely Cause

The trigger composition was restyled in a way that visually isolates the icon from the full-width button.

### How To Verify

- Hover and click across the full trigger width.
- Inspect whether custom children or wrappers changed the button layout.

### Fix

- Keep `AccordionTrigger` as the main interaction surface.
- Treat `AccordionIcon` as decoration inside that trigger.

## Open State Does Not Match Parent Logic

### Symptom

Sections open and close, but the parent feature state falls out of sync.

### Likely Cause

The root is being treated like an uncontrolled accordion while the parent expects [controlled](../../glossary.md#controlled) behavior.

### How To Verify

- Check whether `expanded` and `onChangeExpanded` are wired together.
- Compare the visible state with parent data after several toggles.

### Fix

- Use `expanded` and `onChangeExpanded` together for parent-owned state.
- Keep `defaultExpanded` for uncontrolled flows only.

## Only One Of Several Expanded Items Opens

### Symptom

`expanded` or `defaultExpanded` has two or more values, but only one item opens.

### Likely Cause

Without `multiple`, the accordion shows one open item, like `<details>` elements sharing a `name`: the first of the given items in document order.

### How To Verify

- Check whether `multiple` is set on `Accordion`.
- Check which of the given items comes first in the markup.

### Fix

- Pass `multiple` when several items may be open at once.
- Otherwise pass one value; `onChangeExpanded` is not called for the items the accordion keeps closed.

## Form Errors Disappear Inside Collapsed Sections

### Symptom

Validation exists, but users do not notice it because the relevant section is collapsed.

### Likely Cause

Accordion state and form-error visibility were not designed together.

### How To Verify

- Trigger a real validation error inside a collapsed section.
- Check whether the outer UI signals which section needs attention.

### Fix

- Open the invalid section automatically or show a visible section-level error hint.
- Do not rely on hidden inner error copy as the only signal.
