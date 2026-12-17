import { ComponentProps, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi, type Mock } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import { cleanup, render, type RenderResult } from '@testing-library/react';

import { Collapsible } from '../Collapsible';
import { CollapsibleContent, CollapsibleTrigger } from '../components';

const CollapsibleTest = (props: ComponentProps<typeof Collapsible>) => {
  const { children, ...rest } = props;
  
  return (
    <Collapsible {...rest}>
      {children ?? (
        <>
          <CollapsibleTrigger data-testid='trigger'>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'>Content</CollapsibleContent>
        </>
      )}
    </Collapsible>
  );
};

const GrowingText = () => {
  const [lines, setLines] = useState(1);

  return (
    <div>
      {Array.from({ length: lines }, (_, line) => <p key={line}>Line {line}</p>)}
      <button type='button' onClick={() => setLines(lines + 3)}>More</button>
    </div>
  );
};

const playMotion = () => {
  document.documentElement.dataset.motion = '';
  onTestFinished(() => {
    delete document.documentElement.dataset.motion;
  });
};

const getTrigger = (r: RenderResult) => r.getByTestId('trigger');
const getContent = (r: RenderResult) => r.getByTestId('content');

afterEach(cleanup);

describe('Collapsible', () => {
  describe('Critical User Paths', () => {
    describe('uncontrolled (defaultOpen=false)', () => {
      describe('default', () => {
        let r: RenderResult;
        
        beforeEach(() => {
          r = render(<CollapsibleTest />);
        });
        
        it('content is hidden', async () => {
          await expect.element(getContent(r)).toHaveAttribute('hidden');
          await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'false');
          await expect.element(getContent(r)).not.toHaveAttribute('data-open');
        });
        
        describe('when clicking trigger', () => {
          beforeEach(async () => {
            await userEvent.click(getTrigger(r));
          });
          
          it('sets aria-expanded=true and data-open on the content', async () => {
            await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'true');
            await expect.element(getContent(r)).toHaveAttribute('data-open');
          });
          
          it('closes (still visible until the animation ends)', async () => {
            playMotion();

            await userEvent.click(getTrigger(r));

            await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'false');
            await expect.element(getContent(r)).not.toHaveAttribute('data-open');
            await expect.element(getContent(r)).not.toHaveAttribute('hidden');
          });
        });
      });

      it('reports whether the content is hidden once it mounts and on every change', async () => {
        const onChangeHidden = vi.fn();
        const r = render(<CollapsibleTest onChangeHidden={onChangeHidden} />);
        await expect.poll(() => onChangeHidden.mock.calls).toEqual([[true]]);

        await userEvent.click(getTrigger(r));
        await expect.poll(() => onChangeHidden.mock.calls).toEqual([[true], [false]]);

        await userEvent.click(getTrigger(r));
        await expect.element(getContent(r)).toHaveAttribute('hidden');
        expect(onChangeHidden.mock.calls).toEqual([[true], [false], [true]]);
      });
      
      describe('with defaultOpen=true', () => {
        let r: RenderResult;
        
        beforeEach(() => {
          r = render(<CollapsibleTest defaultOpen />);
        });
        
        it('starts opened (not hidden)', async () => {
          await expect.element(getContent(r)).not.toHaveAttribute('hidden');
          await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'true');
          await expect.element(getContent(r)).toHaveAttribute('data-open');
        });
      });
    });
    
    describe('content id', () => {
      it('generates stable id when not provided', async () => {
        const r = render(<CollapsibleTest />);
        const id = getContent(r).getAttribute('id');
        expect(id).toBeTruthy();
        await expect.element(getTrigger(r)).toHaveAttribute('aria-controls', id!);
      });
    });
    
    describe('controlled', () => {
      let r: RenderResult;
      let onChangeOpen: Mock;
      
      beforeEach(() => {
        onChangeOpen = vi.fn();
        r = render(<CollapsibleTest open={false} onChangeOpen={onChangeOpen} />);
      });
      
      describe('when clicking trigger', () => {
        beforeEach(async () => {
          await userEvent.click(getTrigger(r));
        });
        
        describe('when parent updates open=true', () => {
          beforeEach(() => {
            r.rerender(<CollapsibleTest open onChangeOpen={onChangeOpen} />);
          });
          
          it('opens UI', async () => {
            await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'true');
            await expect.element(getContent(r)).not.toHaveAttribute('hidden');
          });
        });
      });
    });
  });
  
  describe('Error handling', () => {
    it('controlled without onChangeOpen: click does not throw and UI stays controlled', async () => {
      const r = render(<CollapsibleTest open={false} />);
      
      await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'false');
      await expect.element(getContent(r)).not.toHaveAttribute('data-open');
      
      await userEvent.click(getTrigger(r));
      
      await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'false');
      await expect.element(getContent(r)).not.toHaveAttribute('data-open');
    });
  });
  
  describe('Edge Cases', () => {
    it('opens for good the content that find in page reveals, also when a controlled parent keeps it closed', async () => {
      const onChangeOpen = vi.fn();
      const r = render(<CollapsibleTest open={false} onChangeOpen={onChangeOpen} />);
      const content = getContent(r);
      expect(content.getAttribute('hidden')).toBe('until-found');

      content.dispatchEvent(new Event('beforematch', { bubbles: true }));
      content.removeAttribute('hidden');
      expect(onChangeOpen).toHaveBeenLastCalledWith(true);
      await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'true');
      await expect.poll(() => content.getBoundingClientRect().height).toBeGreaterThan(0);
    });

    it('keeps closed content findable in page after it closes', async () => {
      const r = render(<CollapsibleTest defaultOpen />);

      await userEvent.click(getTrigger(r));

      await expect.poll(() => getContent(r).getAttribute('hidden')).toBe('until-found');
      r.rerender(<CollapsibleTest defaultOpen />);
      expect(getContent(r).getAttribute('hidden')).toBe('until-found');
    });

    it('does not toggle when the trigger handler prevents the default', async () => {
      const r = render(
        <CollapsibleTest>
          <CollapsibleTrigger data-testid='trigger' onClick={(event) => event.preventDefault()}>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'>Content</CollapsibleContent>
        </CollapsibleTest>,
      );

      await userEvent.click(getTrigger(r));

      await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'false');
      await expect.element(getContent(r)).toHaveAttribute('hidden');
    });

    it('does not open from a disabled trigger', async () => {
      const r = render(
        <CollapsibleTest>
          <CollapsibleTrigger data-testid='trigger' disabled>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'>Content</CollapsibleContent>
        </CollapsibleTest>,
      );

      await userEvent.click(getTrigger(r), { force: true });

      await expect.element(getTrigger(r)).toHaveAttribute('aria-expanded', 'false');
      await expect.element(getContent(r)).toHaveAttribute('hidden');
    });

    it('still hides the content when the user prefers reduced motion', async () => {
      await commands.emulateReducedMotion('reduce');
      onTestFinished(() => commands.emulateReducedMotion('no-preference'));
      const r = render(<CollapsibleTest defaultOpen />);

      await expect.element(getContent(r)).not.toHaveAttribute('hidden');
      await userEvent.click(getTrigger(r));

      await expect.element(getContent(r)).toHaveAttribute('hidden');
    });

    it('grows with content that changes after opening', async () => {
      const r = render(
        <CollapsibleTest>
          <CollapsibleTrigger data-testid='trigger'>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'><GrowingText /></CollapsibleContent>
        </CollapsibleTest>
      );
      const content = getContent(r);

      await userEvent.click(getTrigger(r));
      await userEvent.click(r.getByRole('button', { name: 'More' }));

      await expect.poll(() => content.getBoundingClientRect().height).toBeCloseTo(content.scrollHeight, 0);
    });

    it('does not animate content that starts open', async () => {
      playMotion();
      const r = render(<CollapsibleTest defaultOpen />);
      const content = getContent(r);

      expect(content.getBoundingClientRect().height).toBeCloseTo(content.scrollHeight, 0);
    });

    it('fits nested content after it opens and closes', async () => {
      const r = render(
        <CollapsibleTest defaultOpen>
          <CollapsibleTrigger data-testid='trigger'>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'>
            <Collapsible>
              <CollapsibleTrigger>Inner</CollapsibleTrigger>
              <CollapsibleContent><div style={{ height: 300 }} /></CollapsibleContent>
            </Collapsible>
          </CollapsibleContent>
        </CollapsibleTest>
      );
      const content = getContent(r);
      const initialHeight = content.getBoundingClientRect().height;

      await userEvent.click(r.getByRole('button', { name: 'Inner' }));
      await expect.poll(() => content.getBoundingClientRect().height).toBe(initialHeight + 300);

      await userEvent.click(r.getByRole('button', { name: 'Inner' }));
      await expect.poll(() => content.getBoundingClientRect().height).toBe(initialHeight);
    });

    it('animates opening again after it closed', async () => {
      const r = render(
        <CollapsibleTest defaultOpen>
          <CollapsibleTrigger data-testid='trigger'>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'><div style={{ height: 300 }} /></CollapsibleContent>
        </CollapsibleTest>
      );
      const content = getContent(r);

      await userEvent.click(getTrigger(r));
      await expect.element(content).toHaveAttribute('hidden');
      playMotion();
      (getTrigger(r) as HTMLButtonElement).click();
      await new Promise(requestAnimationFrame);

      expect(content.getBoundingClientRect().height).toBeLessThan(300);
    });

    it.each([
      ['flex', { display: 'flex', flexDirection: 'column' }],
      ['grid', { display: 'grid', gridTemplateRows: 'auto' }],
    ] as const)('takes the height of its content as a %s item of a container shorter than its items', async (_layout, layout) => {
      const r = render(
        <div style={{ ...layout, height: 100 }}>
          <CollapsibleTest>
            <CollapsibleTrigger data-testid='trigger'>Toggle</CollapsibleTrigger>
            <CollapsibleContent data-testid='content'><div style={{ height: 300 }} /></CollapsibleContent>
          </CollapsibleTest>
        </div>
      );
      const content = getContent(r);

      await userEvent.click(getTrigger(r));

      await expect.element(content).toHaveAttribute('data-open');
      await expect.poll(() => content.getBoundingClientRect().height).toBe(300);
    });

    it('reverses from the current height when toggled mid-animation', async () => {
      playMotion();
      const r = render(
        <CollapsibleTest defaultOpen>
          <CollapsibleTrigger data-testid='trigger'>Toggle</CollapsibleTrigger>
          <CollapsibleContent data-testid='content'><div style={{ height: 300 }} /></CollapsibleContent>
        </CollapsibleTest>
      );
      const content = getContent(r);

      await userEvent.click(getTrigger(r));
      await expect.poll(() => content.getBoundingClientRect().height).toBeLessThan(250);
      const height = content.getBoundingClientRect().height;
      (getTrigger(r) as HTMLButtonElement).click();
      await new Promise(requestAnimationFrame);

      expect(content.getBoundingClientRect().height).toBeGreaterThan(height - 100);
      expect(content.getBoundingClientRect().height).toBeLessThan(300);
    });
  });
  
  describe('Accessibility', () => {
    describe('default trigger (button)', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<CollapsibleTest />);
      });
      
      it('trigger is a button and has type=button', async () => {
        await expect.element(getTrigger(r)).toHaveProperty('tagName', 'BUTTON');
        await expect.element(getTrigger(r)).toHaveAttribute('type', 'button');
      });
    });
  });
});

