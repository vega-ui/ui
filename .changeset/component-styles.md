---
'@vega-ui/react': minor
---

Each component now ships its own stylesheet, `@vega-ui/react/<Component>/style.css`, so a page loads only the CSS of the components it uses: `Button` and `TextField` together take about 1.6 KB gzip instead of 18.3 KB for the full `style.css`. A file imports the stylesheets of the components it builds on and puts its rules in the `ui` cascade layer, so the order of the imports does not matter. Because app styles outside a layer win over the `ui` layer, a reset such as `* { margin: 0 }` should go into a layer declared before it: `@layer reset, ui;`. `@vega-ui/react/style.css` is unchanged and still has no layers.
