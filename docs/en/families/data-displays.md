# Data displays

Use this page when the UI is showing structured information and the first decision is whether the content is static, keyboard-navigable, selectable, picker-like, or paginated.

## Quick Decision Rules

- Use [Table](../components/table/) for semantic tabular content that is primarily read, not navigated cell by cell.
- Use [Grid](../components/grid/) for keyboard-aware cell navigation.
- Use [Grid](../components/grid/) with `selection` when grid navigation also needs selection behavior.
- Use [Grid](../components/grid/) with `GridItem` inside its cells when the grid should read like a picker surface rather than a general interaction matrix.
- Use [Pagination](../components/pagination/) when content is split into discrete pages.
- Use [PageControl](../components/page-control/) when the UI needs compact page or slide indicators rather than full pagination chrome.
- Use [Breadcrumb](../components/breadcrumb/) to show where a page sits in a hierarchy and to go up a level.
- Use [Tabs](../components/tabs/) when one area shows one of several panels and switching keeps the URL.
- Use [Tree](../components/tree/) for items nested several levels deep, such as folders and files, that users open, close and select.
- Use [Attachment](../components/attachment/) to show one file, chosen by the user or stored on a server, with its preview and actions.
- Use [TokenGroup](../components/token-group/) to show a set of values as tokens the user can remove or select, like the values chosen in a combobox.

## By Interaction Model

- Static or reading-first table: [Table](../components/table/)
- Navigable interaction grid: [Grid](../components/grid/)
- Navigable plus selectable grid: [Grid](../components/grid/) with `selection`
- Picker-shaped grid: [Grid](../components/grid/) with `selection` and `GridItem`
- Full page navigation: [Pagination](../components/pagination/)
- Compact page or slide indicator: [PageControl](../components/page-control/)
- Path up a hierarchy: [Breadcrumb](../components/breadcrumb/)
- Panels switched in place: [Tabs](../components/tabs/)
- Nested items that open and close: [Tree](../components/tree/)
- One file with its preview: [Attachment](../components/attachment/)
- Values to remove or select one by one: [TokenGroup](../components/token-group/)

## Common Misclassifications

- Do not use [Table](../components/table/) when active-cell navigation is part of the UX.
- Do not use [Grid](../components/grid/) when the UI is only displaying static rows and columns.
- Do not put `GridItem` into the cells of a [Grid](../components/grid/) for general data navigation when the UI should not read like a chooser.
- Do not use [PageControl](../components/page-control/) when users need explicit page numbers or broader navigation affordances.
- Do not use [Breadcrumb](../components/breadcrumb/) for steps of a flow or a history of visited pages.
- Do not use [Tree](../components/tree/) for a sidebar of page links: that is a `<nav>` with links and collapsible sections.

## Start Here

- Read-only tables and summaries: [Table](../components/table/)
- Schedules, planners, or keyboard-driven matrices: [Grid](../components/grid/)
- Dense choice grids: [Grid](../components/grid/) with `GridItem`
- Lists split across pages: [Pagination](../components/pagination/)
- Carousels, onboarding steps, or slide indicators: [PageControl](../components/page-control/)
- Catalogs, settings, or admin areas several levels deep: [Breadcrumb](../components/breadcrumb/)
- File browsers, folder pickers, or nested categories: [Tree](../components/tree/)
