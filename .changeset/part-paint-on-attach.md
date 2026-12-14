---
'@vega-ui/react': patch
---

Paint only the part that attaches instead of every painted element of the widget. A Tree with 2000 items mounts in half the time, and Tabs, Collapsible and Toast stop repainting their whole widget for each panel, content or close button.
