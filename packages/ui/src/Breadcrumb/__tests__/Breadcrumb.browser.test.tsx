import { AnchorHTMLAttributes, FC } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, type RenderResult } from '@testing-library/react';
import { userEvent } from 'vitest/browser';

import { Breadcrumb } from '../Breadcrumb';
import { BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '../components';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../../Menu';

afterEach(cleanup);

const RouterLink: FC<AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }> = ({ to, ...props }) => <a href={to} {...props} />

const getLink = (r: RenderResult, name: string) => r.getByRole('link', { name });

describe('Breadcrumb', () => {
  describe('Critical User Paths', () => {
    it('marks only the current page', async () => {
      const r = render(
        <Breadcrumb aria-label='Breadcrumb'>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href='/'>Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem><BreadcrumbLink href='/projects' current>Projects</BreadcrumbLink></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      );

      await expect.element(getLink(r, 'Projects')).toHaveAttribute('aria-current', 'page');
      await expect.element(getLink(r, 'Home')).not.toHaveAttribute('aria-current');
    });

    it('renders a router link with asChild, keeping its address and the current page', async () => {
      const r = render(
        <Breadcrumb aria-label='Breadcrumb'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild current className='custom'>
                <RouterLink to='/projects/5'>Spring release</RouterLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      );

      const link = getLink(r, 'Spring release');
      await expect.element(link).toHaveAttribute('href', '/projects/5');
      await expect.element(link).toHaveAttribute('aria-current', 'page');
      await expect.element(link).toHaveClass('custom');
    });
  });

  describe('Edge Cases', () => {
    it('opens a menu of sibling sections from the current level drawn as a breadcrumb link', async () => {
      const r = render(
        <Breadcrumb aria-label='Breadcrumb'>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href='/settings'>Settings</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <Menu>
                <MenuTrigger asChild>
                  <BreadcrumbLink asChild current>
                    <button type='button'>Members</button>
                  </BreadcrumbLink>
                </MenuTrigger>
                <MenuContent aria-label='Sections'>
                  <MenuItem asChild><a href='/settings/members'>Members</a></MenuItem>
                  <MenuItem asChild><a href='/settings/roles'>Roles</a></MenuItem>
                </MenuContent>
              </Menu>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      );

      const trigger = r.getByRole('button', { name: 'Members' });
      await expect.element(trigger).toHaveAttribute('aria-current', 'page');
      await userEvent.click(trigger);

      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect.element(r.getByRole('menuitem', { name: 'Roles' })).toBeVisible();
    });
  });

  describe('Accessibility', () => {
    it('keeps the separators out of the list that assistive technologies read', async () => {
      const r = render(
        <Breadcrumb aria-label='Breadcrumb'>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href='/'>Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem><BreadcrumbLink href='/projects'>Projects</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>›</BreadcrumbSeparator>
            <BreadcrumbItem><BreadcrumbLink href='/projects/5' current>Spring release</BreadcrumbLink></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      );

      await expect.element(r.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
      expect(r.getAllByRole('listitem')).toHaveLength(3);
      expect(r.getByRole('list').textContent).toBe('Home/Projects›Spring release');
    });
  });
});
