---
"@vega-ui/react": patch
---

A closed `CollapsibleContent` and `AccordionContent` keep `hidden="until-found"` after React renders again, so find in page finds their text. React wrote `hidden` as a plain flag over it.
