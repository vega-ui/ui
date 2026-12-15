# TokenGroup Troubleshooting

## Delete Does Not Remove A Token

### Symptom

Delete or Backspace on a focused token does nothing.

### Likely Cause

The keys only press the `TokenRemove` of the token. The token has none, its `TokenRemove` is disabled, or its `onClick` does not remove the value from your state.

### How To Verify

- Click the `TokenRemove` of the same token: if that does not remove it either, the `onClick` is the problem.

### Fix

- Render a `TokenRemove` in every token that can be removed, and take the value out of your state in its `onClick`.

## The Focus Falls To The Page After The Last Token Is Removed

### Symptom

After the last token is removed, the focus is on the page instead of the field before the group.

### Likely Cause

The group was unmounted once it was empty, like with `values.length > 0 && <TokenGroup>`, so nothing was left to move the focus.

### How To Verify

- Check whether the group is rendered while it has no tokens.

### Fix

- Keep the group rendered while it is empty; an empty `TokenList` takes no space.

## A Click Does Not Select A Token

### Symptom

A click on a token, or Space, does not select it.

### Likely Cause

The group has no `selection`, or the token is disabled. A click on `TokenRemove` never selects its token.

### How To Verify

- Check `selection` on the group, `disabled` on the group and the token, and whether `onChangeValue` is called.

### Fix

- Set `selection='single'` or `selection='multiple'` on the group, and update `value` in `onChangeValue` when it is controlled.

## Tokens Are Selected Or Removed Together

### Symptom

Selecting one token selects another too, or the arrow keys skip a token.

### Likely Cause

Two tokens share a `value`, so the group sees them as one token.

### How To Verify

- Check the `value` of every `Token` in the group.

### Fix

- Give every token its own `value`.
