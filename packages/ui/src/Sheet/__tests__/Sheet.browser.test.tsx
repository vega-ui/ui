/// <reference types="@vitest/browser-playwright" />
import { ComponentProps, CSSProperties, FC, Profiler } from 'react';
import { afterAll, afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { cleanup, fireEvent, render, type RenderResult } from '@testing-library/react';
import { cdp, commands, page, server, userEvent } from 'vitest/browser';

import { Sheet } from '../Sheet';
import { SheetClose, SheetContent, SheetHandle, SheetTrigger } from '../components';

beforeEach(() => page.viewport(414, 400));
afterAll(() => page.viewport(414, 896));
afterEach(cleanup);

const TESTID_TRIGGER = 'trigger';
const TESTID_CONTENT = 'content';
const TESTID_HANDLE = 'handle';
const TESTID_MAIN = 'main';
const TESTID_CLOSE = 'close';

const LOREM = 'Lorem Ipsum is simply dummy text of the printing and typesetting industry';

type SheetTestProps = ComponentProps<typeof Sheet> & Pick<ComponentProps<typeof SheetContent>, 'closedBy' | 'style'>

const SheetTest: FC<SheetTestProps> = ({ closedBy, style, children, ...props }) => (
  <Sheet {...props}>
    <SheetTrigger data-testid={TESTID_TRIGGER}>Open</SheetTrigger>
    <SheetContent data-testid={TESTID_CONTENT} closedBy={closedBy} style={style} aria-label='Details'>
      <SheetHandle aria-label='Resize sheet' data-testid={TESTID_HANDLE} />
      <div data-testid={TESTID_MAIN}>
        {LOREM}
        <button data-testid={TESTID_CLOSE}>Close</button>
        {children}
      </div>
    </SheetContent>
  </Sheet>
);

const ScrollableSheetTest: FC<ComponentProps<typeof Sheet>> = (props) => (
  <Sheet defaultOpen snapPoints={[0.5, 1]} {...props}>
    <SheetContent data-testid={TESTID_CONTENT}>
      <div data-testid={TESTID_MAIN} style={{ overflow: 'auto' }}>
        <p style={{ height: 2000 }}>{LOREM}</p>
      </div>
    </SheetContent>
  </Sheet>
);

const getTrigger = (r: RenderResult) => r.getByTestId(TESTID_TRIGGER);
const queryContent = (r: RenderResult) => r.queryByTestId(TESTID_CONTENT) as HTMLDialogElement | null;
const getContent = (r: RenderResult) => r.getByTestId(TESTID_CONTENT) as HTMLDialogElement;
const getSurface = (r: RenderResult) => getContent(r).children[0] as HTMLElement;
const getSurfaceWidth = (r: RenderResult) => Math.round(getSurface(r).getBoundingClientRect().width);
const getFill = (r: RenderResult) => getComputedStyle(getContent(r), '::after');
const getMain = (r: RenderResult) => r.getByTestId(TESTID_MAIN);
const getHandle = (r: RenderResult) => r.getByTestId(TESTID_HANDLE);
const getOffset = (r: RenderResult) => parseFloat(getContent(r).style.getPropertyValue('--sheet-offset'));

const waitOpened = async (r: RenderResult) => {
  await expect.element(queryContent(r)).toBeInTheDocument();
  await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
  await expect.poll(() => getContent(r).matches(':modal')).toBe(true);
  await Promise.all(document.getAnimations().map((animation) => animation.finished));
};

const waitClosed = async (r: RenderResult) => {
  await expect.element(queryContent(r)).not.toBeInTheDocument();
};

const waitShown = async (r: RenderResult) => {
  await expect.element(queryContent(r)).toBeInTheDocument();
  await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
  await expect.poll(() => getContent(r).matches(':popover-open')).toBe(true);
  await Promise.all(document.getAnimations().map((animation) => animation.finished));
};

const clickBackdrop = async (r: RenderResult) => {
  await userEvent.click(getContent(r), { position: { x: 10, y: -10 } });
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const pointer = { pointerId: 7, isPrimary: true, button: 0, buttons: 1, clientX: 100 };

const drag = async (target: HTMLElement, distance: number, { flick = false } = {}) => {
  const y = 300;
  fireEvent.pointerDown(target, { ...pointer, clientY: y });

  for (let step = 1; step <= 6; step++) {
    await wait(16);
    fireEvent.pointerMove(target, { ...pointer, clientY: y + (distance * step) / 6 });
  }

  if (!flick) await wait(150);
  fireEvent.pointerUp(target, { ...pointer, clientY: y + distance });
};

const touchDrag = async (target: HTMLElement, distance: number) => {
  const frame = window.frameElement?.getBoundingClientRect() ?? new DOMRect(0, 0, innerWidth, innerHeight);
  const scale = frame.width / innerWidth;
  const rect = target.getBoundingClientRect();
  const x = frame.left + (rect.left + rect.width / 2) * scale;
  const y = frame.top + (Math.max(rect.top, 0) + 100) * scale;
  const session = cdp();

  await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });

  for (let step = 1; step <= 10; step++) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (distance * scale * step) / 10 }] });
    await new Promise(requestAnimationFrame);
  }

  await wait(150);
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
};

describe('Sheet', () => {
  describe('Critical User Paths', () => {
    describe('SheetClose', () => {
      it('closes the sheet with the close transition', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        const r = render(
          <Sheet defaultOpen>
            <SheetContent data-testid='close-content' aria-label='Panel'>
              <SheetClose>Done</SheetClose>
            </SheetContent>
          </Sheet>
        );
        await expect.poll(() => (r.getByTestId('close-content') as HTMLDialogElement).matches(':modal')).toBe(true);
        await expect.poll(() => r.getByTestId('close-content').getAnimations({ subtree: true }).length).toBe(0);

        await userEvent.click(r.getByRole('button', { name: 'Done' }));

        expect(r.getByTestId('close-content').matches(':modal')).toBe(false);
        await expect.element(r.getByTestId('close-content')).toHaveAttribute('data-status', 'close');
        expect(r.getByTestId('close-content').matches(':popover-open')).toBe(true);
        await expect.element(r.queryByTestId('close-content')).not.toBeInTheDocument();
      });

      it('closes inside a form without submitting it', async () => {
        const onSubmit = vi.fn();
        const r = render(
          <Sheet defaultOpen>
            <SheetContent data-testid={TESTID_CONTENT} aria-label='Panel'>
              <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
                <SheetClose>Cancel</SheetClose>
              </form>
            </SheetContent>
          </Sheet>
        );
        await waitOpened(r);

        await userEvent.click(r.getByRole('button', { name: 'Cancel' }));

        await waitClosed(r);
        expect(onSubmit).not.toHaveBeenCalled();
      });

      it('closes through its child with asChild and keeps the child onClick', async () => {
        const onClick = vi.fn();
        const onChangeOpen = vi.fn();
        const r = render(
          <Sheet open onChangeOpen={onChangeOpen}>
            <SheetContent aria-label='Panel'>
              <SheetClose asChild>
                <button aria-label='Close' onClick={onClick}>×</button>
              </SheetClose>
            </SheetContent>
          </Sheet>
        );

        await userEvent.click(r.getByRole('button', { name: 'Close' }));

        expect(onClick).toHaveBeenCalledOnce();
        expect(onChangeOpen).toHaveBeenCalledExactlyOnceWith(false);
      });

      it('requests close once when asChild submits a form with method dialog', async () => {
        const onChangeOpen = vi.fn();
        const r = render(
          <Sheet open onChangeOpen={onChangeOpen}>
            <SheetContent aria-label='Panel'>
              <form method='dialog'>
                <SheetClose asChild>
                  <button>Done</button>
                </SheetClose>
              </form>
            </SheetContent>
          </Sheet>
        );

        await userEvent.click(r.getByRole('button', { name: 'Done' }));

        expect(onChangeOpen).toHaveBeenCalledExactlyOnceWith(false);
      });
    });

    describe('open and close', () => {
      it('closes on backdrop click', async () => {
        const r = render(<SheetTest defaultOpen />);
        await waitOpened(r);

        await clickBackdrop(r);

        await waitClosed(r);
      });

      it('closes on submit of a form with method dialog', async () => {
        const r = render(
          <SheetTest defaultOpen>
            <form method='dialog'>
              <button>Submit</button>
            </form>
          </SheetTest>
        );
        await waitOpened(r);

        await userEvent.click(r.getByRole('button', { name: 'Submit' }));

        await waitClosed(r);
      });

      it('requests open and close through onChangeOpen when controlled', async () => {
        const onChangeOpen = vi.fn();
        const r = render(<SheetTest open={false} onChangeOpen={onChangeOpen} />);

        await userEvent.click(getTrigger(r));
        expect(onChangeOpen).toHaveBeenLastCalledWith(true);
        await expect.element(queryContent(r)).not.toBeInTheDocument();

        r.rerender(<SheetTest open onChangeOpen={onChangeOpen} />);
        await waitOpened(r);

        await clickBackdrop(r);
        expect(onChangeOpen).toHaveBeenLastCalledWith(false);
        await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');

        r.rerender(<SheetTest open={false} onChangeOpen={onChangeOpen} />);
        await waitClosed(r);
      });
    });

    describe('snap points', () => {
      it('fits the content without snap points', async () => {
        const r = render(<SheetTest defaultOpen />);
        await waitOpened(r);

        expect(getContent(r).offsetHeight).toBeLessThan(400);
        expect(getOffset(r)).toBe(0);
      });

      it('fits the content by default, with snap points too', async () => {
        const r = render(<SheetTest defaultOpen snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        expect(getContent(r).offsetHeight).toBeLessThan(400);
        expect(getOffset(r)).toBe(0);
      });

      it('reopens at the default snap point, reports the return to it, and reports the same move again after it', async () => {
        const onChangeActiveSnapPoint = vi.fn();
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} onChangeActiveSnapPoint={onChangeActiveSnapPoint} />);
        await waitOpened(r);
        await drag(getMain(r), -150);
        await expect.poll(() => getOffset(r)).toBe(0);

        await userEvent.keyboard('{Escape}');
        await waitClosed(r);
        await userEvent.click(getTrigger(r));
        await waitOpened(r);

        expect(getOffset(r)).toBe(200);
        expect(onChangeActiveSnapPoint.mock.calls).toEqual([[1], [0]]);

        await drag(getMain(r), -150);
        await expect.poll(() => getOffset(r)).toBe(0);
        expect(onChangeActiveSnapPoint.mock.calls).toEqual([[1], [0], [1]]);
      });
    });

    describe('dragging', () => {
      it('follows the pointer while dragging', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);
        const top = getContent(r).getBoundingClientRect().top;

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 250 });

        await expect.element(getContent(r)).toHaveAttribute('data-dragging');
        expect(getContent(r).getBoundingClientRect().top).toBeCloseTo(top - 50, 1);

        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 150 });
        expect(getContent(r).getBoundingClientRect().top).toBeCloseTo(top - 150, 1);

        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 150 });
        await expect.element(getContent(r)).not.toHaveAttribute('data-dragging');
      });

      it('glides to the snap point it is released at after its first open', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        await page.viewport(414, 896);
        const r = render(
          <SheetTest snapPoints={['160px', 0.5, 1]}>
            <div style={{ height: 2000 }} />
          </SheetTest>
        );
        await userEvent.click(getTrigger(r));
        await waitOpened(r);

        await drag(getMain(r), -150);
        await new Promise(requestAnimationFrame);
        const gliding = getContent(r).getBoundingClientRect().top;
        await Promise.all(document.getAnimations().map((animation) => animation.finished));

        expect(gliding).toBeGreaterThan(getContent(r).getBoundingClientRect().top + 1);
      });

      it('stops under a press while settling and resumes when it is released', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        await drag(getMain(r), -150);
        await wait(50);

        const top = getContent(r).getBoundingClientRect().top;
        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        expect(getContent(r).getBoundingClientRect().top).toBeCloseTo(top, 0);
        await wait(50);
        expect(getContent(r).getBoundingClientRect().top).toBeCloseTo(top, 0);

        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 300 });
        await expect.poll(() => getContent(r).getBoundingClientRect().top).toBe(0);
      });

      it('stays under the pointer when grabbed while settling', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        await drag(getMain(r), -150);
        await wait(50);
        expect(getContent(r).getAnimations().length).toBeGreaterThan(0);

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        const top = getContent(r).getBoundingClientRect().top;
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 290 });

        expect(getContent(r).getBoundingClientRect().top).toBeCloseTo(top - 10, 0);

        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 290 });
      });

      it('closes on a flick down', async () => {
        const r = render(<SheetTest defaultOpen />);
        await waitOpened(r);

        await drag(getMain(r), 60, { flick: true });

        await waitClosed(r);
      });

      it('continues a flick at its speed and takes the full duration after a slow drag', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);
        const getDuration = () => getContent(r).getAnimations().find((animation) => (animation as CSSTransition).transitionProperty === '--sheet-offset')?.effect?.getTiming().duration;

        await drag(getMain(r), -120, { flick: true });

        await expect.poll(getDuration).toBeLessThan(500);
        await expect.poll(() => getContent(r).style.getPropertyValue('--sheet-release-duration')).toBe('');
        await Promise.all(document.getAnimations().map((animation) => animation.finished));

        await drag(getMain(r), 150);

        await expect.poll(getDuration).toBe(500);
      });

      it('keeps the width of its surface while it closes from the top', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} defaultSnapPoint={1} />);
        await waitOpened(r);

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 20 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 390 });
        const width = getSurfaceWidth(r);
        expect(width).toBeLessThan(innerWidth);

        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 390 });
        await wait(100);

        expect(getSurfaceWidth(r)).toBe(width);
      });

      describe.runIf(server.browser === 'chromium')('touch', () => {
        it('drags the sheet up by its scrollable content below the top snap point', async () => {
          const r = render(<ScrollableSheetTest />);
          await waitOpened(r);

          await touchDrag(getMain(r), -300);

          await expect.poll(() => getOffset(r)).toBe(0);
          expect(getMain(r).scrollTop).toBe(0);
        });

        it('scrolls the content on a drag up at the top snap point', async () => {
          const r = render(<ScrollableSheetTest defaultSnapPoint={1} />);
          await waitOpened(r);

          await touchDrag(getMain(r), -300);

          await expect.poll(() => getMain(r).scrollTop).toBeGreaterThan(0);
          expect(getOffset(r)).toBe(0);
        });

        it('drags the sheet down by its content scrolled to the top', async () => {
          const onChangeActiveSnapPoint = vi.fn();
          const r = render(<ScrollableSheetTest defaultSnapPoint={1} onChangeActiveSnapPoint={onChangeActiveSnapPoint} />);
          await waitOpened(r);

          await touchDrag(getMain(r), 250);

          await expect.poll(() => onChangeActiveSnapPoint).toHaveBeenCalledWith(0);
        });
      });
    });

    describe('closedBy', () => {
      it('stays open on backdrop click when closedBy=closerequest', async () => {
        const r = render(<SheetTest defaultOpen closedBy='closerequest' />);
        await waitOpened(r);

        await clickBackdrop(r);

        await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
      });

      it('closes on Escape when closedBy=closerequest', async () => {
        const r = render(<SheetTest defaultOpen closedBy='closerequest' />);
        await waitOpened(r);

        await userEvent.keyboard('{Escape}');

        await waitClosed(r);
      });

      it('stays open on backdrop click when closedBy=none', async () => {
        const r = render(<SheetTest defaultOpen closedBy='none' />);
        await waitOpened(r);

        await clickBackdrop(r);

        await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
      });

      it('ignores Escape when closedBy=none', async () => {
        const r = render(<SheetTest defaultOpen closedBy='none' />);
        await waitOpened(r);

        await userEvent.keyboard('{Escape}');

        await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
      });
    });

    describe('overlay', () => {
      it('reports how far the sheet is raised from its lowest to its top snap point', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);
        const getExpansion = () => parseFloat(getContent(r).style.getPropertyValue('--sheet-expansion'));

        expect(getExpansion()).toBe(0);

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 200 });

        await expect.poll(getExpansion).toBeCloseTo(0.54, 2);
        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 200 });
      });

      it('keeps clear of the sides at its lowest snap point and widens to them at the top', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        await expect.poll(() => getSurfaceWidth(r)).toBe(innerWidth - 32);
        const contentWidth = getMain(r).offsetWidth;

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 100 });

        await expect.poll(() => getSurfaceWidth(r)).toBe(innerWidth);

        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 100 });

        await expect.poll(() => getSurfaceWidth(r)).toBe(innerWidth);
        expect(getMain(r).offsetWidth).toBe(contentWidth);
      });

      it('rises from below the viewport when a tall sheet opens', async () => {
        const r = render(<SheetTest style={{ height: '100%' }} snapPoints={[0.5, 1]} />);

        fireEvent.click(getTrigger(r));

        await expect.element(queryContent(r)).toBeInTheDocument();
        await expect.poll(() => getContent(r).matches(':modal')).toBe(true);

        expect(getContent(r).getBoundingClientRect().top).toBeGreaterThan(innerHeight / 2);
      });

      it('rises straight to its snap point the first time it opens', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        const r = render(<SheetTest style={{ height: '100%' }} snapPoints={['100px', 1]} />);
        const tops: number[] = [];

        fireEvent.click(getTrigger(r));
        await expect.element(queryContent(r)).toBeInTheDocument();
        for (let frame = 0; frame < 30; frame++) {
          await new Promise(requestAnimationFrame);
          tops.push(getContent(r).getBoundingClientRect().top);
        }

        await Promise.all(document.getAnimations().map((animation) => animation.finished));

        expect(Math.min(...tops)).toBeGreaterThan(getContent(r).getBoundingClientRect().top - 1);
      });

      it('returns to its snap point when the browser cancels the drag', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 340 });
        fireEvent.pointerCancel(getMain(r), { ...pointer, clientX: 0, clientY: 0 });

        await expect.element(getContent(r)).not.toHaveAttribute('data-dragging');
        await expect.poll(() => getOffset(r)).toBe(200);
      });

      it('returns to its snap point when the parent rejects the move', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} activeSnapPoint={0} />);
        await waitOpened(r);

        const resting = getOffset(r);

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 100 });
        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 100 });

        await expect.poll(() => getOffset(r)).toBe(resting);
        await expect.poll(() => getSurfaceWidth(r)).toBe(innerWidth - 32);
      });

      it('floats clear of the bottom edge and the sides with rounded corners when it fits short content', async () => {
        const r = render(<SheetTest defaultOpen />);
        await waitOpened(r);

        await expect.poll(() => getContent(r).getBoundingClientRect().bottom).toBeCloseTo(innerHeight - 16, 1);
        expect(getSurfaceWidth(r)).toBe(innerWidth - 32);
        expect(getFill(r).display).toBe('none');
      });

      it('floats above the bottom edge at a lower snap point', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        await expect.poll(() => document.elementFromPoint(innerWidth / 2, innerHeight - 8)).toBe(getContent(r));
        expect(getContent(r).contains(document.elementFromPoint(innerWidth / 2, innerHeight - 24))).toBe(true);
      });

      it('sits on the bottom edge at the full width when it reaches the top of the viewport', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} />);
        await waitOpened(r);

        await expect.poll(() => getContent(r).getBoundingClientRect().bottom).toBeCloseTo(innerHeight, 1);
        await expect.poll(() => getFill(r).display).toBe('block');
        expect(getSurfaceWidth(r)).toBe(innerWidth);
      });

      it('takes the full width with --sheet-inset: 0', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%', '--sheet-inset': '0px' } as CSSProperties} snapPoints={[0.5, 1]} />);
        await waitOpened(r);

        expect(getSurfaceWidth(r)).toBe(innerWidth);
      });

      it('lines its content up with the edges of its floating surface at its own side padding and width', async () => {
        const r = render(<SheetTest defaultOpen style={{ '--sheet-padding-inline': '0px', '--sheet-max-width': '300px' } as CSSProperties} />);
        await waitOpened(r);

        const surface = getSurface(r).getBoundingClientRect();
        const main = getMain(r).getBoundingClientRect();
        expect(surface.width).toBeCloseTo(300 - 32, 0);
        expect(main.left).toBeCloseTo(surface.left, 0);
        expect(main.right).toBeCloseTo(surface.right, 0);
      });

      it('fades the backdrop as the sheet is dragged down', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[1]} />);
        await waitOpened(r);

        fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
        fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 500 });

        await expect.poll(() => parseFloat(getComputedStyle(getContent(r), '::backdrop').opacity)).toBeCloseTo(0.5);
        fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 500 });
      });
    });

    describe('non-modal', () => {
      it('leaves the page usable while it stays open', async () => {
        const onClick = vi.fn();
        const r = render(
          <>
            <button data-testid='outside' onClick={onClick}>Outside</button>
            <SheetTest defaultOpen modal={false} />
          </>
        );
        await waitShown(r);

        expect(getContent(r).matches(':modal')).toBe(false);
        expect(document.documentElement.hasAttribute('data-modal-open')).toBe(false);

        await userEvent.click(r.getByTestId('outside'));
        expect(onClick).toHaveBeenCalledOnce();
        await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
      });

      it('moves between snap points by a drag and stays open on a flick down when closedBy=none', async () => {
        const r = render(<SheetTest defaultOpen modal={false} closedBy='none' style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
        await waitShown(r);
        expect(getOffset(r)).toBe(200);

        await drag(getMain(r), -150);
        await expect.poll(() => getOffset(r)).toBe(0);

        await drag(getMain(r), 300, { flick: true });
        await expect.poll(() => getOffset(r)).toBe(200);
        await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
      });

      it('rests a pixel snap point above the bottom safe area', async () => {
        const r = render(<SheetTest defaultOpen modal={false} style={{ height: '100%', '--sheet-safe-area-bottom': '34px' } as CSSProperties} snapPoints={['64px', 1]} />);
        await waitShown(r);

        expect(getOffset(r)).toBe(innerHeight - 34 - 64);
      });

      it('closes with SheetClose and opens again from the trigger while it animates out', async () => {
        document.documentElement.dataset.motion = '';
        onTestFinished(() => {
          delete document.documentElement.dataset.motion;
        });
        const r = render(
          <Sheet defaultOpen modal={false}>
            <SheetTrigger data-testid={TESTID_TRIGGER}>Open</SheetTrigger>
            <SheetContent data-testid={TESTID_CONTENT} aria-label='Panel'>
              <SheetClose>Done</SheetClose>
            </SheetContent>
          </Sheet>
        );
        await waitShown(r);

        await userEvent.click(r.getByRole('button', { name: 'Done' }));
        await expect.element(getContent(r)).toHaveAttribute('data-status', 'close');
        fireEvent.click(getTrigger(r));

        await waitShown(r);
        expect(getContent(r).matches(':modal')).toBe(false);

        await userEvent.click(r.getByRole('button', { name: 'Done' }));
        await waitClosed(r);
      });
    });
  });

  describe('Edge Cases', () => {
    it('asks onCancel before a flick closes it, and stays open when it prevents the close, like Escape', async () => {
      const onCancel = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
      const r = render(
        <Sheet defaultOpen>
          <SheetContent data-testid={TESTID_CONTENT} aria-label='Details' onCancel={onCancel}>
            <div data-testid={TESTID_MAIN}>{LOREM}</div>
          </SheetContent>
        </Sheet>
      );
      await waitOpened(r);

      await drag(getMain(r), 60, { flick: true });
      await expect.poll(() => onCancel.mock.calls.length).toBe(1);
      await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
      await expect.poll(() => getOffset(r)).toBe(0);

      onCancel.mockImplementation(() => {});
      await drag(getMain(r), 60, { flick: true });
      await waitClosed(r);
      expect(onCancel).toHaveBeenCalledTimes(2);
    });

    it('slides in when something reads its style before it opens, as password managers do', async () => {
      document.documentElement.dataset.motion = '';
      onTestFinished(() => {
        delete document.documentElement.dataset.motion;
      });
      const showModal = HTMLDialogElement.prototype.showModal;
      HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
        this.getBoundingClientRect();
        showModal.call(this);
      };
      onTestFinished(() => {
        HTMLDialogElement.prototype.showModal = showModal;
      });
      const r = render(<SheetTest />);

      await userEvent.click(getTrigger(r));

      await expect.poll(() => getContent(r).getAnimations().length).toBeGreaterThan(0);
    });

    it('does not submit the surrounding form on trigger click', async () => {
      const onSubmit = vi.fn();
      const r = render(
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          <SheetTest />
        </form>
      );

      await userEvent.click(getTrigger(r));

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('stays open when the user prevents the submit of a form with method dialog', async () => {
      const r = render(
        <SheetTest defaultOpen>
          <form method='dialog' onSubmit={(event) => event.preventDefault()}>
            <button>Submit</button>
          </form>
        </SheetTest>
      );
      await waitOpened(r);

      await userEvent.click(r.getByRole('button', { name: 'Submit' }));

      await wait(500);
      await expect.element(getContent(r)).toHaveAttribute('data-status', 'open');
    });

    it('swallows the click that ends a drag', async () => {
      const onClick = vi.fn();
      const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
      await waitOpened(r);
      r.getByTestId(TESTID_CLOSE).addEventListener('click', onClick);

      await drag(r.getByTestId(TESTID_CLOSE), -150);
      fireEvent.click(r.getByTestId(TESTID_CLOSE), { detail: 1 });

      expect(onClick).not.toHaveBeenCalled();
    });

    it('keeps its content from scrolling while a touch drags it', async () => {
      const r = render(<ScrollableSheetTest />);
      await waitOpened(r);
      const touchMove = () => {
        const event = new Event('touchmove', { bubbles: true, cancelable: true });
        getMain(r).dispatchEvent(event);
        return event.defaultPrevented;
      };

      fireEvent.pointerDown(getMain(r), { ...pointer, pointerType: 'touch', clientY: 300 });
      expect(touchMove()).toBe(false);
      fireEvent.pointerMove(getMain(r), { ...pointer, pointerType: 'touch', clientY: 250 });
      expect(touchMove()).toBe(true);
      fireEvent.pointerUp(getMain(r), { ...pointer, pointerType: 'touch', clientY: 250 });

      expect(touchMove()).toBe(false);
    });
  });

  describe('Accessibility', () => {
    it('focuses the sheet itself on open and the trigger on close', async () => {
      const r = render(<SheetTest />);
      getTrigger(r).focus();

      await userEvent.keyboard('{Enter}');
      await waitOpened(r);
      await expect.element(getContent(r)).toHaveFocus();

      await userEvent.keyboard('{Escape}');
      await waitClosed(r);
      await expect.element(getTrigger(r)).toHaveFocus();
    });

    it('returns focus to the trigger after closing with SheetClose', async () => {
      const r = render(
        <Sheet>
          <SheetTrigger data-testid={TESTID_TRIGGER}>Open</SheetTrigger>
          <SheetContent data-testid={TESTID_CONTENT} aria-label='Panel'>
            <SheetClose>Done</SheetClose>
          </SheetContent>
        </Sheet>
      );
      getTrigger(r).focus();
      await userEvent.keyboard('{Enter}');
      await waitOpened(r);

      r.getByRole('button', { name: 'Done' }).focus();
      await userEvent.keyboard('{Enter}');
      await waitClosed(r);

      await expect.element(getTrigger(r)).toHaveFocus();
    });

    it('keeps focus where it is when a non-modal sheet opens and lets the page take focus', async () => {
      const r = render(
        <>
          <button data-testid='outside'>Outside</button>
          <SheetTest modal={false} />
        </>
      );
      getTrigger(r).focus();

      await userEvent.keyboard('{Enter}');
      await waitShown(r);
      await expect.element(getTrigger(r)).toHaveFocus();

      r.getByTestId('outside').focus();
      await expect.element(r.getByTestId('outside')).toHaveFocus();
    });

    it('focuses the autoFocus element on open', async () => {
      const r = render(<SheetTest defaultOpen><input data-testid='input' autoFocus /></SheetTest>);
      await waitOpened(r);

      await expect.element(r.getByTestId('input')).toHaveFocus();
    });

    describe('handle', () => {
      it('is a button that expands to the next snap point', async () => {
        const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.25, 0.5, 1]} />);
        await waitOpened(r);

        await expect.element(getHandle(r)).toHaveRole('button');
        await expect.element(getHandle(r)).toHaveAccessibleName('Resize sheet');

        await userEvent.click(getHandle(r));
        await expect.poll(() => getOffset(r)).toBe(200);
      });

      it('starts a drag without snap points', async () => {
        const r = render(<SheetTest defaultOpen />);
        await waitOpened(r);

        await commands.mouseDrag(`[data-testid="${TESTID_HANDLE}"]`, 300);

        await waitClosed(r);
      });

      it('is hidden from assistive technology without snap points', async () => {
        const r = render(<SheetTest defaultOpen />);
        await waitOpened(r);

        await expect.element(getHandle(r)).toBeDisabled();
        await expect.element(getHandle(r)).toHaveAttribute('aria-hidden', 'true');
      });
    });
  });

  describe('Performance', () => {
    const dragBy = async (target: HTMLElement, from: number, to: number) => {
      for (let y = from; y >= to; y -= 10) {
        fireEvent.pointerMove(target, { ...pointer, clientY: y });
        await new Promise(requestAnimationFrame);
      }
    };

    it('does not render on the moves of a drag', async () => {
      const onRender = vi.fn();
      const r = render(
        <Profiler id='sheet' onRender={onRender}>
          <SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />
        </Profiler>
      );
      await waitOpened(r);

      fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
      fireEvent.pointerMove(getMain(r), { ...pointer, clientY: 295 });
      await new Promise(requestAnimationFrame);
      onRender.mockClear();
      await dragBy(getMain(r), 290, 200);

      expect(onRender).not.toHaveBeenCalled();
      fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 200 });
    });

    it('keeps its layout boxes while dragging', async () => {
      const r = render(<SheetTest defaultOpen style={{ height: '100%' }} snapPoints={[0.5, 1]} />);
      await waitOpened(r);
      const getBoxes = () => [getContent(r), getMain(r)].map(({ offsetTop, offsetLeft, offsetWidth, offsetHeight }) => [offsetTop, offsetLeft, offsetWidth, offsetHeight]);
      const boxes = getBoxes();

      fireEvent.pointerDown(getMain(r), { ...pointer, clientY: 300 });
      await dragBy(getMain(r), 290, 100);

      expect(getBoxes()).toEqual(boxes);
      fireEvent.pointerUp(getMain(r), { ...pointer, clientY: 100 });
    });
  });
});
