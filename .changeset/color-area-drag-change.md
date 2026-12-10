---
"@vega-ui/widgets": patch
"@vega-ui/react": patch
---

- `@vega-ui/widgets`: the color area widget only writes its inputs while the pointer drags and commits the moved axes once the press is released.
- `@vega-ui/react`: a drag on a `ColorArea` fires `input` on its inputs at every move and `change` once the pointer is released, like a native range, where it fired `change` at every move.
