---
"@vega-ui/react": major
---

`NumberFieldInput`, `PhoneFieldInput`, `DateFieldInput`, `MonthFieldInput`, `DateRangeFieldInput`, `DateTimeFieldInput`, `TimeFieldInput` and `ColorFieldInput` no longer take `maxLength` and `minLength`, like native number, date, time and color inputs, where these attributes do not apply. These fields write their text themselves, so Chromium and Firefox ignored the attributes, and WebKit cut the typed text before the field formatted it. The length of the text follows the rules of each field: `format`, `numbering`, `min`, `max` and `maximumFractionDigits`.
