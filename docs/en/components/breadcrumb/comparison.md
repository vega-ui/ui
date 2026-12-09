# Breadcrumb Comparison

## Quick Decision Rule

Use `Breadcrumb` to show where a page sits in a hierarchy and to let users go up a level. Use `Tabs` or a side navigation to move between pages of the same level, and `Pagination` for pages of one list.

## `Breadcrumb` vs `Tabs`

- Use `Breadcrumb` for the path from the top of a hierarchy down to the current page.
- Use `Tabs` for panels of the same level, switched in place.

## `Breadcrumb` vs a back link

- Use `Breadcrumb` when users need any level above, not only the parent.
- Use a single link to the parent when the hierarchy is shallow or the screen is narrow; the parent link on a phone is a breadcrumb pattern, see [Patterns](./patterns.md).

## `Breadcrumb` vs steps of a flow

- Use `Breadcrumb` for places in a hierarchy that users can revisit in any order.
- Do not use it for steps of a checkout or a wizard: those show progress, not a place.

## Choose This Component When

- the site or the app has three or more levels, such as a store catalog or settings
- users land deep in the hierarchy from search or a shared link
- the page heading alone does not tell where the page belongs

## Do Not Choose This Component When

- the site is flat, with one or two levels
- the trail would repeat the main navigation item for item
- the path is a history of visited pages rather than a hierarchy
