# Breadcrumb Troubleshooting

## Screen Readers Read The Separators

### Symptom

Screen readers announce `slash` or `greater than` between the levels, or count more items than there are levels.

### Likely Cause

The separator was typed as text inside `BreadcrumbItem` or `BreadcrumbLink`, or a `BreadcrumbSeparator` was wrapped in a `BreadcrumbItem`.

### How To Verify

- check that every separator is a `BreadcrumbSeparator` placed directly in `BreadcrumbList`

### Fix

Move the glyph into `BreadcrumbSeparator`, which renders an `<li aria-hidden>` of its own.

## Short Names Are Cut Too

### Symptom

Every name in the trail ends with an ellipsis, not only the long one.

### Likely Cause

`BreadcrumbList` was restyled as a flex row, or the items got a fixed width.

### How To Verify

- inspect the `display` of `BreadcrumbList` and the width of the items

### Fix

Keep the grid of `BreadcrumbList`: its columns shrink only below their content when the row does not fit, so only long names give way.

## The Trail Overflows Its Container

### Symptom

The trail runs past the edge of a card or a sidebar instead of shortening the names.

### Likely Cause

A parent flex item keeps the trail at its full width through the flex auto minimum.

### How To Verify

- check the parent of `Breadcrumb` for `display: flex` without `min-width: 0` on the child

### Fix

Give the flex child that holds `Breadcrumb` `min-width: 0`, or a fixed or maximum width.

## Find In Page Scrolls Inside A Link

### Symptom

Searching the page for a hidden part of a long name scrolls the text inside the link sideways.

### Likely Cause

`overflow: hidden` was set on `BreadcrumbLink`, which makes it a scroll container.

### How To Verify

- inspect the computed `overflow-x` of the link

### Fix

Remove the override. `BreadcrumbLink` uses `overflow-x: clip`, which cuts the text without a scroll container.

## Every Level Looks Current With A Router

### Symptom

With react-router, the current page style or `aria-current` shows on several levels.

### Likely Cause

`NavLink` was used inside `BreadcrumbLink asChild`. It marks every route that matches the start of the path, so every parent level matches too.

### How To Verify

- check which link component is inside `BreadcrumbLink`

### Fix

Use `Link` and mark the current page with `current`.
