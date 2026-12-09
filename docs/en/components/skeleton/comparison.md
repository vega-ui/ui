# Skeleton Comparison

## Quick Decision Rule

Use `Skeleton` when the layout of the loading content is known. Use `Spinner` when it is not, or when the wait is short and local.

## `Skeleton` vs `Spinner`

- Use `Skeleton` for cards, lists, profiles and forms whose shape you can render before the data arrives.
- Use `Spinner` inside a button or for a wait with no layout to show.

## `Skeleton` vs `Progress`

- Use `Skeleton` when you do not know how long loading takes.
- Use `Progress` when the completion is known, like an upload.

## Choose This Component When

- the content has a known shape and is waiting for data
- you want the page to keep its layout while it loads

## Do Not Choose This Component When

- the user is waiting for an action they started, like saving
- the content is empty or failed to load: show an empty or error state instead
