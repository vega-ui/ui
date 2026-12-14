import { act, ComponentProps, FC } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { userEvent } from 'vitest/browser';

import { Tree } from '../Tree';
import { TreeGroup, TreeItem, TreeItemLabel, TreeItemTrigger } from '../components';
import { useTreeContext } from '../contexts';

afterEach(cleanup);

const FilesTest: FC<Partial<ComponentProps<typeof Tree>> & { onOpen?: () => void, renamed?: boolean }> = ({ onOpen, renamed = false, ...props }) => (
  <>
    <button type='button'>before</button>
    <Tree aria-label='Files' {...props}>
      <TreeItem value='src'>
        <TreeItemLabel><TreeItemTrigger>›</TreeItemTrigger>src</TreeItemLabel>
        <TreeGroup>
          <TreeItem value='components'>
            <TreeItemLabel><TreeItemTrigger>›</TreeItemTrigger>components</TreeItemLabel>
            <TreeGroup>
              <TreeItem value='button'><TreeItemLabel>button.tsx</TreeItemLabel></TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value='index'><TreeItemLabel onClick={onOpen}>index.ts</TreeItemLabel></TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value='readme'><TreeItemLabel>{renamed ? 'notes.md' : 'readme.md'}</TreeItemLabel></TreeItem>
    </Tree>
  </>
);

const item = (name: string) => [...document.querySelectorAll<HTMLElement>('[role="treeitem"]')].find((element) => document.getElementById(element.getAttribute('aria-labelledby')!)?.textContent?.endsWith(name))!;

describe('Critical User Paths', () => {
  it('enters on the first item, opens and closes items with Right and Left and walks the visible ones', async () => {
    const onChangeExpanded = vi.fn();
    const result = render(<FilesTest onChangeExpanded={onChangeExpanded} />);

    result.getByRole('button', { name: 'before' }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(item('src'));

    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(item('readme.md'));

    await userEvent.keyboard('{ArrowUp}{ArrowRight}');
    expect(item('src').getAttribute('aria-expanded')).toBe('true');
    expect(onChangeExpanded).toHaveBeenLastCalledWith(['src']);

    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(item('components'));

    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(item('index.ts'));

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(document.activeElement).toBe(item('src'));
    expect(item('src').getAttribute('aria-expanded')).toBe('false');
  });

  it('opens and closes an item from its trigger', async () => {
    render(<FilesTest />);

    await userEvent.click(item('src').querySelector('[aria-hidden="true"]')!);
    expect(item('src').getAttribute('aria-expanded')).toBe('true');
    expect(item('components').checkVisibility()).toBe(true);

    await userEvent.click(item('src').querySelector('[aria-hidden="true"]')!);
    expect(item('src').getAttribute('aria-expanded')).toBe('false');
    await expect.poll(() => item('components').checkVisibility()).toBe(false);
  });

  it('opens a branch clicked on its row or with Enter when the tree has no selection, unless the onClick of its row prevents it', async () => {
    render(
      <Tree aria-label='Files'>
        <TreeItem value='src'>
          <TreeItemLabel>src</TreeItemLabel>
          <TreeGroup><TreeItem value='index'><TreeItemLabel>index.ts</TreeItemLabel></TreeItem></TreeGroup>
        </TreeItem>
        <TreeItem value='docs'>
          <TreeItemLabel onClick={(event) => event.preventDefault()}>docs</TreeItemLabel>
          <TreeGroup>
            <TreeItem value='drafts'>
              <TreeItemLabel>drafts</TreeItemLabel>
              <TreeGroup><TreeItem value='guide'><TreeItemLabel>guide.md</TreeItemLabel></TreeItem></TreeGroup>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>
    );

    await userEvent.click(item('src'));
    expect(item('src').getAttribute('aria-expanded')).toBe('true');

    await userEvent.keyboard('{Enter}');
    expect(item('src').getAttribute('aria-expanded')).toBe('false');

    await userEvent.click(item('docs'));
    expect(item('docs').getAttribute('aria-expanded')).toBe('false');

    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(document.activeElement).toBe(item('drafts'));

    await userEvent.click(item('drafts').firstElementChild!);
    expect(item('drafts').getAttribute('aria-expanded')).toBe('true');
  });

  it('selects the clicked item or the focused one with Space and starts the tab stop on it', async () => {
    const onChangeValue = vi.fn();
    const result = render(<FilesTest defaultExpanded={['src']} onChangeValue={onChangeValue} />);

    await userEvent.click(item('index.ts'));
    expect(onChangeValue).toHaveBeenLastCalledWith('index');
    expect(item('index.ts').getAttribute('aria-selected')).toBe('true');

    await userEvent.keyboard('{ArrowDown} ');
    expect(onChangeValue).toHaveBeenLastCalledWith('readme');

    result.getByRole('button', { name: 'before' }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(item('readme.md'));
  });

  it('clicks the row of the focused item on Enter', async () => {
    const onOpen = vi.fn();
    render(<FilesTest defaultExpanded={['src']} onOpen={onOpen} />);

    item('index.ts').focus();
    await userEvent.keyboard('{Enter}');
    expect(onOpen).toHaveBeenCalledOnce();
  });
});

describe('Edge Cases', () => {
  it('skips a disabled tree on Tab and opens nothing clicked on its rows', async () => {
    const result = render(<FilesTest disabled />);

    result.getByRole('button', { name: 'before' }).focus();
    await userEvent.tab();
    expect(result.getByRole('tree').contains(document.activeElement)).toBe(false);

    await userEvent.click(document.getElementById(item('src').getAttribute('aria-labelledby')!)!);
    expect(item('src').getAttribute('aria-expanded')).toBe('false');
    expect(result.getByRole('tree').contains(document.activeElement)).toBe(false);
  });

  it('keeps the focus in place on a typed letter with typeahead turned off', async () => {
    const result = render(<FilesTest typeahead={false} />);

    result.getByRole('button', { name: 'before' }).focus();
    await userEvent.tab();
    await userEvent.keyboard('r');
    expect(document.activeElement).toBe(item('src'));
  });

  it('finds an item by the spoken text of its row, also after a rename', async () => {
    const result = render(<FilesTest />);

    item('readme.md').focus();
    await userEvent.keyboard('s');
    expect(document.activeElement).toBe(item('src'));

    result.rerender(<FilesTest renamed />);
    result.getByRole('button', { name: 'before' }).focus();
    item('src').focus();
    await userEvent.keyboard('n');
    expect(document.activeElement).toBe(item('notes.md'));
  });

  it('finds an item by its label instead of the text of its row', async () => {
    render(
      <Tree aria-label='Files'>
        <TreeItem value='src'><TreeItemLabel>src</TreeItemLabel></TreeItem>
        <TreeItem value='notes' label='Notes'><TreeItemLabel>📝 Notes</TreeItemLabel></TreeItem>
      </Tree>
    );

    item('src').focus();
    await userEvent.keyboard('n');
    expect(document.activeElement).toBe(item('Notes'));
  });

  it('opens a branch whose group is still empty', async () => {
    render(
      <Tree aria-label='Files'>
        <TreeItem value='lazy'>
          <TreeItemLabel>lazy</TreeItemLabel>
          <TreeGroup aria-busy />
        </TreeItem>
      </Tree>
    );

    item('lazy').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(item('lazy').getAttribute('aria-expanded')).toBe('true');
  });

  it('moves the focus to the closed item when a click without a press hides the focused child', async () => {
    render(<FilesTest defaultExpanded={['src']} />);

    item('index.ts').focus();
    item('src').querySelector<HTMLElement>('[id]')!.click();
    await expect.poll(() => document.activeElement).toBe(item('src'));
  });

  it('shows a group that find in page reveals after it was closed', async () => {
    render(<FilesTest />);
    const group = () => item('src').querySelector<HTMLElement>('[role="group"]')!;
    const trigger = item('src').querySelector<HTMLElement>('[aria-hidden="true"]')!;

    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await expect.poll(() => group().getAttribute('hidden')).toBe('until-found');

    group().dispatchEvent(new Event('beforematch', { bubbles: true }));
    group().removeAttribute('hidden');
    await expect.poll(() => group().getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it('finds an item by the text of a row that mounts again', async () => {
    const RenamedTest: FC<{ name: string }> = ({ name }) => (
      <Tree aria-label='Files'>
        <TreeItem value='other'><TreeItemLabel>other</TreeItemLabel></TreeItem>
        <TreeItem value='renamed'><TreeItemLabel key={name}>{name}</TreeItemLabel></TreeItem>
      </Tree>
    );
    const result = render(<RenamedTest name='alpha' />);

    result.rerender(<RenamedTest name='beta' />);
    item('other').focus();
    await userEvent.keyboard('b');
    expect(document.activeElement).toBe(item('beta'));
  });
});

describe('Performance', () => {
  it('does not subscribe each item to the element registry of the tree', () => {
    const files = Array.from({ length: 40 }, (_, index) => `file-${index}`)
    let subscribe: MockInstance | undefined
    const Probe: FC = () => {
      const { elements } = useTreeContext().handle
      subscribe ??= vi.spyOn(elements, 'subscribe')
      return null
    }

    render(
      <Tree aria-label='Files'>
        <Probe />
        {files.map((file) => <TreeItem key={file} value={file}><TreeItemLabel>{file}</TreeItemLabel></TreeItem>)}
      </Tree>,
    )

    expect(subscribe?.mock.calls.length).toBeLessThan(files.length)
  })
})

describe('Accessibility', () => {
  it('renders the own disabled state of an item and its label in the first commit and on the server', async () => {
    const element = (
      <Tree aria-label='Files'>
        <TreeItem data-testid='readme' value='readme' disabled>
          <TreeItemLabel data-testid='label'>readme.md</TreeItemLabel>
        </TreeItem>
      </Tree>
    );
    const server = document.createElement('div');
    server.innerHTML = renderToString(element);
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((changes) => records.push(...changes));
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['aria-disabled', 'data-disabled'] });
    render(element);
    await act(async () => { await Promise.resolve(); });
    records.push(...observer.takeRecords());
    const changed = records.map((record) => `${(record.target as Element).getAttribute('data-testid')} ${record.attributeName}`);
    observer.disconnect();

    for (const root of [server, document.body]) {
      const attribute = (id: string, name: string) => root.querySelector(`[data-testid="${id}"]`)?.getAttribute(name);
      expect(attribute('readme', 'aria-disabled')).toBe('true');
      expect(attribute('label', 'data-disabled')).toBe('true');
    }
    expect(changed).toEqual([]);
  });

  it('renders the level, an open branch and the tab stop on the selected item on the server and in the first commit, and keeps them once the items register', async () => {
    const element = (
      <Tree aria-label='Files' defaultExpanded={['src']} defaultValue='index'>
        <TreeItem data-testid='src' value='src'>
          <TreeItemLabel>src</TreeItemLabel>
          <TreeGroup>
            <TreeItem data-testid='index' value='index'><TreeItemLabel>index.ts</TreeItemLabel></TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem data-testid='readme' value='readme'><TreeItemLabel>readme.md</TreeItemLabel></TreeItem>
      </Tree>
    );
    const server = document.createElement('div');
    server.innerHTML = renderToString(element);
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((changes) => records.push(...changes));
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['tabindex', 'aria-level', 'aria-expanded'] });
    render(element);
    await act(async () => { await Promise.resolve(); });
    records.push(...observer.takeRecords());
    observer.disconnect();

    for (const root of [server, document.body]) {
      const attributes = (id: string) => ['tabindex', 'aria-level', 'aria-expanded'].map((name) => root.querySelector(`[data-testid="${id}"]`)?.getAttribute(name));
      expect(attributes('src')).toEqual(['-1', '1', 'true']);
      expect(attributes('index')).toEqual(['0', '2', null]);
      expect(attributes('readme')).toEqual(['-1', '1', null]);
    }
    expect(records).toEqual([]);
  });

  it('names each item by its own row, not by its children, and gives it its level and position', async () => {
    const result = render(<FilesTest defaultExpanded={['src']} />);

    await expect.element(result.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
    await expect.element(result.getByRole('treeitem', { name: 'src' })).toBeInTheDocument();
    expect(item('index.ts').getAttribute('aria-level')).toBe('2');
    expect(item('index.ts').getAttribute('aria-posinset')).toBe('2');
    expect(item('index.ts').getAttribute('aria-setsize')).toBe('2');
    expect(item('readme.md').hasAttribute('aria-expanded')).toBe(false);
    expect(item('readme.md').hasAttribute('aria-selected')).toBe(false);
  });

  it('hides a closed group from assistive technologies', async () => {
    render(<FilesTest defaultExpanded={['src']} />);

    item('src').focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect.poll(() => item('src').querySelector('[role="group"]')?.getAttribute('aria-hidden')).toBe('true');
  });
});
