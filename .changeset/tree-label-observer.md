---
'@vega-ui/react': patch
---

`TreeItemLabel` watches the text of its own row for typeahead, so a `TreeItem` no longer listens to every element that joins or leaves the tree. A `Tree` mounts and unmounts in time linear in the number of its items.
