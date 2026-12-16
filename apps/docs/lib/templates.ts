import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getComponents } from './content';
import { getDictionary, type Locale } from './i18n';

export const TEMPLATES = Object.keys(getDictionary('en').templates.items);

export const getTemplateSourceUrl = (name: string) => `https://github.com/vega-ui/ui/tree/main/docs/examples/templates/${name}`;

const toPascalCase = (slug: string) => slug.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join('');

const getTemplateSource = (name: string) => {
  const folder = join(process.cwd(), '../../docs/examples/templates', name);

  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => readFileSync(join(folder, file), 'utf8'))
    .join('\n');
};

export const getTemplateComponents = (name: string, locale: Locale = 'en') => {
  const imports = [...getTemplateSource(name).matchAll(/import \{([^}]+)\} from '@vega-ui\/react';/g)].map((match) => match[1]).join(',');
  const names = imports.split(',').map((entry) => entry.trim()).filter((entry) => entry !== '' && !entry.startsWith('type '));
  const components = getComponents(locale).map((component) => ({ ...component, pascal: toPascalCase(component.slug) }));

  const findComponent = (exported: string) => components
    .filter((component) => exported.startsWith(component.pascal))
    .sort((a, b) => b.pascal.length - a.pascal.length)[0];

  const used = new Set(names.map(findComponent).filter((component) => component !== undefined));

  return [...used]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((component) => ({ slug: component.slug, title: component.title }));
};
