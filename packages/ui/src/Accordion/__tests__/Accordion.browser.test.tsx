import { ComponentProps, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi, type Mock } from 'vitest';
import { userEvent } from 'vitest/browser';
import { cleanup, render, type RenderResult, waitFor } from '@testing-library/react';

import { Accordion } from '../Accordion';
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from '../components';

const ITEMS = ['One', 'Two', 'Three'] as const;

const AccordionTest = (props: ComponentProps<typeof Accordion>) => {
  const { children, ...rest } = props;
  
  return (
    <Accordion {...rest}>
      {children ??
        ITEMS.map((val) => (
          <AccordionItem key={val} value={val}>
            <AccordionHeader>
              <AccordionTrigger>Trigger {val}</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Content {val}</AccordionContent>
          </AccordionItem>
        ))}
    </Accordion>
  );
};

const getTrigger = (r: RenderResult, val: (typeof ITEMS)[number]) => r.getByText(`Trigger ${val}`);
const getContent = (r: RenderResult, val: (typeof ITEMS)[number]) => r.getByText(`Content ${val}`);

afterEach(cleanup);


describe('Accordion', () => {
  describe('Critical User Paths', () => {
    describe('single (multiple=false)', () => {
      describe('default', () => {
        let r: RenderResult;
        
        beforeEach(() => {
          r = render(<AccordionTest />);
        });
        
        it('all closed', async () => {
          await expect.element(getContent(r, 'One')).not.toBeVisible();
          await expect.element(getContent(r, 'Two')).not.toBeVisible();
          await expect.element(getContent(r, 'Three')).not.toBeVisible();
        });
        
        it('opens One (keeps others closed) and sets aria-expanded=true', async () => {
          await userEvent.click(getTrigger(r, 'One'));
          
          await expect.element(getContent(r, 'One')).toBeVisible();
          await expect.element(getContent(r, 'Two')).not.toBeVisible();
          await expect.element(getContent(r, 'Three')).not.toBeVisible();
          await expect.element(getTrigger(r, 'One')).toHaveAttribute('aria-expanded', 'true');
        });
        
        it('collapses the previous item with its animation when another opens', async () => {
          document.documentElement.dataset.motion = '';
          onTestFinished(() => {
            delete document.documentElement.dataset.motion;
          });
          await userEvent.click(getTrigger(r, 'One'));
          await expect.poll(() => getContent(r, 'One').getAnimations().length).toBe(0);

          await userEvent.click(getTrigger(r, 'Two'));

          expect(getContent(r, 'One')).toBeVisible();
          await expect.element(getContent(r, 'One')).not.toBeVisible();
        });
        
        it('animates the opened item up to its full height', async () => {
          document.documentElement.dataset.motion = '';
          onTestFinished(() => {
            delete document.documentElement.dataset.motion;
          });
          const content = getContent(r, 'One');

          await userEvent.click(getTrigger(r, 'One'));

          const [animation] = content.getAnimations();
          const to = (animation.effect as KeyframeEffect).getKeyframes().at(-1)!.height;
          await animation.finished;
          expect(parseFloat(String(to))).toBeCloseTo(content.getBoundingClientRect().height, 0);
        });

        it('starts the opened item from zero height, padding included', async () => {
          document.documentElement.dataset.motion = '';
          onTestFinished(() => {
            delete document.documentElement.dataset.motion;
          });
          const content = getContent(r, 'One');

          await userEvent.click(getTrigger(r, 'One'));

          const [animation] = content.getAnimations();
          animation.pause();
          animation.currentTime = 1;
          expect(content.getBoundingClientRect().height).toBeCloseTo(0, 0);
        });

        it('closes opened item on second click and sets aria-expanded=false', async () => {
          await userEvent.click(getTrigger(r, 'Two'));
          await userEvent.click(getTrigger(r, 'Two'));
          
          await expect.element(getContent(r, 'Two')).not.toBeVisible();
          await expect.element(getTrigger(r, 'Two')).toHaveAttribute('aria-expanded', 'false');
        });
      });
      
      describe('with defaultExpanded', () => {
        let r: RenderResult;
        
        beforeEach(() => {
          r = render(<AccordionTest defaultExpanded={['One']} />);
        });
        
        it('opens default item and keeps others closed', async () => {
          await expect.element(getContent(r, 'One')).toBeVisible();
          await expect.element(getContent(r, 'Two')).not.toBeVisible();
          await expect.element(getContent(r, 'Three')).not.toBeVisible();
        });
      });
      
      describe('controlled', () => {
        let r: RenderResult;
        let onChangeExpanded: Mock;
        
        beforeEach(() => {
          onChangeExpanded = vi.fn();
          r = render(<AccordionTest expanded={['Two']} onChangeExpanded={onChangeExpanded} />);
        });
        
        it('opens the item the parent opens', async () => {
          r.rerender(<AccordionTest expanded={['One']} onChangeExpanded={onChangeExpanded} />);

          await expect.element(getContent(r, 'One')).toBeVisible();
          await expect.element(getContent(r, 'Two')).not.toBeVisible();
        });

        it('clicking another trigger calls onChangeExpanded (UI stays controlled)', async () => {
          await userEvent.click(getTrigger(r, 'One'));
          
          await waitFor(() => {
            expect(onChangeExpanded).toHaveBeenLastCalledWith(['One']);
          })
          await expect.element(getContent(r, 'Two')).toBeVisible();
          await expect.element(getContent(r, 'One')).not.toBeVisible();
        });
      });
    });
    
    describe('multiple=true', () => {
      describe('default', () => {
        let r: RenderResult;
        
        beforeEach(() => {
          r = render(<AccordionTest multiple />);
        });
        
        it('closing One keeps Two open', async () => {
          await userEvent.click(getTrigger(r, 'One'));
          await userEvent.click(getTrigger(r, 'Two'));
          await userEvent.click(getTrigger(r, 'One'));
          
          await expect.element(getContent(r, 'One')).not.toBeVisible();
          await expect.element(getContent(r, 'Two')).toBeVisible();
        });
      });
    });
  });
  
  describe('Error handling', () => {
    it('duplicate value: both items follow the one value', async () => {
      const r = render(
        <AccordionTest>
          <AccordionItem value='dup'>
            <AccordionHeader>
              <AccordionTrigger>Trigger A</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Content A</AccordionContent>
          </AccordionItem>
          
          <AccordionItem value='dup'>
            <AccordionHeader>
              <AccordionTrigger>Trigger B</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Content B</AccordionContent>
          </AccordionItem>
        </AccordionTest>,
      );
      
      await userEvent.click(r.getByText('Trigger A'));
      await expect.element(r.getByText('Content A')).toBeVisible();
      await expect.element(r.getByText('Content B')).toBeVisible();
      await expect.element(r.getByText('Trigger B')).toHaveAttribute('aria-expanded', 'true');
    });
    
    describe('controlled without onChangeExpanded', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<AccordionTest expanded={['One']} />);
      });
      
      it('does not throw and keeps current open item', async () => {
        await userEvent.click(getTrigger(r, 'Two'));
        
        await expect.element(getContent(r, 'One')).toBeVisible();
        await expect.element(getContent(r, 'Two')).not.toBeVisible();
      });
    });
  });
  
  describe('Edge Cases', () => {
    it('passes html attributes and onClick of the trigger to the button', async () => {
      const onClick = vi.fn();
      const r = render(
        <Accordion>
          <AccordionItem value='one'>
            <AccordionHeader>
              <AccordionTrigger id='trigger' aria-describedby='hint' data-testid='trigger' onClick={onClick}>
                Trigger
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Content</AccordionContent>
          </AccordionItem>
        </Accordion>
      );

      const trigger = r.getByTestId('trigger');
      await expect.element(trigger).toHaveAttribute('id', 'trigger');
      await expect.element(trigger).toHaveAttribute('aria-describedby', 'hint');

      await userEvent.click(trigger);

      expect(onClick).toHaveBeenCalledTimes(1);
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    it('starts closing a controlled item from its full height, padding included', async () => {
      const Controlled = () => {
        const [expanded, setExpanded] = useState<string[]>(['One']);

        return <AccordionTest expanded={expanded} onChangeExpanded={setExpanded} />;
      };
      const r = render(<Controlled />);
      document.documentElement.dataset.motion = '';
      onTestFinished(() => {
        delete document.documentElement.dataset.motion;
      });
      const content = getContent(r, 'One');
      const height = content.getBoundingClientRect().height;

      await userEvent.click(getTrigger(r, 'One'));

      const [animation] = content.getAnimations();
      animation.pause();
      animation.currentTime = 0;
      expect(content.getBoundingClientRect().height).toBeCloseTo(height, 0);
    });

    it('shows only the first given item in document order open without multiple, like details with a name, and reports no change for it', async () => {
      const onChangeExpanded = vi.fn();
      const r = render(<AccordionTest expanded={['Three', 'Two']} onChangeExpanded={onChangeExpanded} />);

      await expect.element(getContent(r, 'Two')).toBeVisible();
      await expect.element(getContent(r, 'Three')).not.toBeVisible();
      await expect.element(getTrigger(r, 'Three')).toHaveAttribute('aria-expanded', 'false');
      expect(onChangeExpanded).not.toHaveBeenCalled();

      await userEvent.click(getTrigger(r, 'Two'));
      expect(onChangeExpanded).toHaveBeenCalledExactlyOnceWith([]);
    });

    describe('defaultExpanded contains missing value', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<AccordionTest defaultExpanded={['Missing']} />);
      });
      
      it('does not crash and nothing opens', async () => {
        await expect.element(getContent(r, 'One')).not.toBeVisible();
        await expect.element(getContent(r, 'Two')).not.toBeVisible();
        await expect.element(getContent(r, 'Three')).not.toBeVisible();
      });
    });
    
  });
  
  describe('Accessibility', () => {
    describe('aria', () => {
      let r: RenderResult;
      
      beforeEach(() => {
        r = render(<AccordionTest />);
      });
      
      it('trigger has aria-controls', async () => {
        await expect.element(getTrigger(r, 'One')).toHaveAttribute('aria-controls', getContent(r, 'One').id);
      });
    });
  });
});