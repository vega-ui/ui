---
'@vega-ui/react': patch
'@vega-ui/widgets': patch
---

**A swiped `Sheet` leaves from where it was dragged, at the speed of the finger.** A controlled sheet jumped back to its snap point before closing, because it returned to rest between the close request and the parent's `open={false}`; it now holds the dragged position until it closes. A swipe that closed the sheet also lost its release duration before the close started, so the sheet always took the full duration and braked hard after a quick flick; the close now keeps that duration. After any release the sheet moves on a curve that only slows down, so it no longer speeds up halfway; opening and closing with a button keep their curve.

**A long file name no longer widens `FileField`.** `FileFieldValue` counted the whole name in the field's intrinsic width, so a flex or grid parent stretched the field past its container when a file was chosen. Like the native file input, the field now keeps its width and the name is cut with an ellipsis.
