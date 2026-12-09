# Status and feedback

Use this page when the UI should communicate state, loading, progress, measurement, or identity display and the main choice is between compact metadata, feedback messaging, or quantitative indicators.

## Quick Decision Rules

- Use [Badge](../components/badge/) for compact status or category metadata.
- Use [Alert](../components/alert/) for short semantic feedback messages.
- Use [Toast](../components/toast/) for a short message about something that happened away from the focus of the user, like an Undo after archiving or a failed background upload.
- Use [Spinner](../components/spinner/) for compact indeterminate loading.
- Use [Skeleton](../components/skeleton/) to keep the layout of content while its data loads.
- Use [Progress](../components/progress/) for temporal completion.
- Use [Meter](../components/meter/) for bounded descriptive measurement.
- Use [MeterStack](../components/meter-stack/) when one measurement is composed of meaningful parts.
- Use [Avatar](../components/avatar/) for one person or entity identity surface.
- Use [AvatarStack](../components/avatar-stack/) for a compact group identity signal.

## By Meaning

- Compact metadata: [Badge](../components/badge/)
- Short feedback message: [Alert](../components/alert/)
- Temporary message about something elsewhere or later: [Toast](../components/toast/)
- Unknown-duration loading: [Spinner](../components/spinner/)
- Content with a known layout waiting for data: [Skeleton](../components/skeleton/)
- Known or bar-like completion: [Progress](../components/progress/)
- Bounded score, capacity, or level: [Meter](../components/meter/)
- Segmented composition breakdown: [MeterStack](../components/meter-stack/)
- One identity: [Avatar](../components/avatar/)
- Group identity preview: [AvatarStack](../components/avatar-stack/)

## Common Misclassifications

- Do not use [Badge](../components/badge/) for full messages that need hierarchy or explanation.
- Do not use [Alert](../components/alert/) as a neutral layout container.
- Do not use [Toast](../components/toast/) for feedback on the control the user just used, or as the only way to an action: show feedback in place, and keep every action of a toast reachable in the page.
- Do not use [Spinner](../components/spinner/) when exact progress is known.
- Do not use [Skeleton](../components/skeleton/) for an action the user started, like saving, or for content that failed to load.
- Do not use [Progress](../components/progress/) for static scores or quotas.
- Do not use [Meter](../components/meter/) for async completion.
- Do not use [AvatarStack](../components/avatar-stack/) when explicit names or roles matter more than compactness.

## Start Here

- Feedback near content or forms: [Alert](../components/alert/), [Badge](../components/badge/)
- Undo, background results and news away from the focus: [Toast](../components/toast/)
- Loading states: [Skeleton](../components/skeleton/), [Spinner](../components/spinner/), [Progress](../components/progress/)
- Metrics and usage displays: [Meter](../components/meter/), [MeterStack](../components/meter-stack/)
- Identity surfaces: [Avatar](../components/avatar/), [AvatarStack](../components/avatar-stack/)
