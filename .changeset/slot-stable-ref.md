---
'@vega-ui/react': patch
---

`asChild` keeps the refs of the component and of its child attached when the component renders again, instead of detaching and attaching both on every render.
