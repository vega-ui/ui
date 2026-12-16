import { Release } from '@/components/Release';
import type { ReleaseDiff } from '@/components/ReleaseApi';
import { codeKey } from '@/lib/code';
import { getComponents, getKeyboard } from '@/lib/content';
import { getHighlightStyles, highlight } from '@/lib/highlight';
import { getDictionary, type Locale } from '@/lib/i18n';
import { getChanges, getRelease, RELEASE } from '@/lib/release';
import { TEMPLATES } from '@/lib/templates';
import { getPageMetadata } from '@/lib/site';

const FIRST = ['menu', 'combobox', 'tabs', 'tree', 'toast', 'color-picker', 'wheel-picker', 'toolbar', 'month-field', 'file-target', 'breadcrumb', 'kbd-shortcut', 'skeleton'];

const DIFFS: { key: ReleaseDiff['key'], before: string, after: string }[] = [
  {
    key: 'submit',
    before: '<form>\n  <Button type=\'submit\'>Save</Button>\n</form>',
    after: '<form>\n  <Button>Save</Button>\n</form>',
  },
  {
    key: 'dialog',
    before: '<DialogPortal>\n  <DialogBackdrop>\n    <DialogContent>…</DialogContent>\n  </DialogBackdrop>\n</DialogPortal>',
    after: '<DialogContent>…</DialogContent>',
  },
  {
    key: 'checkbox',
    before: '<Checkbox checked={on}>\n  <CheckboxHiddenInput name=\'news\' />\n</Checkbox>',
    after: '<Checkbox>\n  <CheckboxInput name=\'news\' checked={on} />\n</Checkbox>',
  },
];

export const getReleaseMetadata = (locale: Locale) => {
  const t = getDictionary(locale).release;

  return getPageMetadata(locale, `/releases/${RELEASE}/`, t.metaTitle, t.description);
};

export const ReleaseScreen = async ({ locale }: { locale: Locale }) => {
  const release = getRelease();
  const keys = getKeyboard('tree', locale)
    .filter((row) => row.keys.every((key) => !key.includes('+')))
    .flatMap((row) => row.keys)
    .filter((key) => !/^[a-z]$/.test(key));
  const diffs = await Promise.all(DIFFS.map(async (diff) => ({ key: diff.key, before: await highlight(diff.before, 'tsx'), after: await highlight(diff.after, 'tsx') })));
  const highlightStyles = getHighlightStyles(diffs.flatMap((diff) => [diff.before, diff.after]));
  const components = new Map(getComponents(locale).map((component) => [component.slug, component]));
  const order = (slug: string) => FIRST.includes(slug) ? FIRST.indexOf(slug) : FIRST.length;
  const cards = release.added
    .filter((slug) => components.has(slug))
    .sort((a, b) => order(a) - order(b))
    .map((slug) => ({ slug, title: components.get(slug)?.title ?? slug, summary: components.get(slug)?.summary ?? '' }));

  return (
    <>
      <style href={`code-highlight-${codeKey(highlightStyles)}`} precedence='default'>{highlightStyles}</style>
      <Release release={release} cards={cards} keys={keys} diffs={diffs} changes={getChanges(locale)} templates={TEMPLATES.length} />
    </>
  );
};
