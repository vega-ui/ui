'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  AlertMain,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  Checkbox,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  CheckboxInput,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Heading,
  Icon,
  Label,
  Meter,
  MeterTrack,
  Radio,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeading,
  TableRow,
  Text,
  TextField,
  TextFieldInput,
  VisuallyHidden,
} from '@vega-ui/react';
import { Check, CheckIcon, ChevronDownIcon, Download, Link, TriangleAlertIcon, XIcon } from '@vega-ui/icons';
import { ACCENTS } from '@/lib/accent';
import { CONTROL_SIZES, FONT_PRESETS, HEADING_WEIGHTS, isControl, resolveType, SCALES, TEXT_STYLES, TYPE_ITEMS, type TypeItem, type TypeValues, type TypographySettings } from '@/lib/typography';
import { DEFAULT_THEME, DENSITIES, exportCss, parseTheme, previewVars, RADII, RADIUS_VALUES, radiusStep, siteCss, themeQuery, type Scheme, type ThemeSettings } from '@/lib/theme';
import { applyStoredTheme } from '@/lib/storedTheme';
import { CodeBlock } from './CodeBlock';
import { useDictionary } from './LocaleProvider';
import styles from './ThemeEditor.module.css';

const CLOSE_STYLE = { flexShrink: 0, '--button-height': '24px', '--button-br-ratio': 0.5 } as CSSProperties;

const TYPE_RANGES: Record<keyof TypeValues, { min: number, max: number, step: number, unit: string }> = {
  size: { min: 8, max: 96, step: 1, unit: 'px' },
  lineHeight: { min: 8, max: 120, step: 1, unit: 'px' },
  weight: { min: 100, max: 900, step: 100, unit: '' },
  tracking: { min: -0.05, max: 0.1, step: 0.005, unit: 'em' },
};

const DISPLAY_LINE_HEIGHT = { min: 0.9, max: 1.6, step: 0.05, unit: '' };

const formatType = (item: TypeItem, values: TypeValues) => {
  const size = `${values.size}/${values.lineHeight}`;
  if (isControl(item)) return size;

  return `${size} · ${values.weight} · ${values.tracking}em`;
};

const controlStyle = (item: TypeItem) => ({ fontSize: `var(--${item}-font-size)`, lineHeight: `var(--${item}-line-height)` });

const applyToSite = (settings: ThemeSettings) => {
  const css = siteCss(settings);

  localStorage.setItem('accent', settings.accent);
  localStorage.setItem('radius', radiusStep(settings.radius) ?? 'custom');

  if (css) localStorage.setItem('theme-css', css);
  else localStorage.removeItem('theme-css');

  applyStoredTheme();
};

export const ThemeEditor = () => {
  const t = useDictionary();
  const e = t.themeEditor;
  const id = useId();
  const [settings, setSettings] = useState(DEFAULT_THEME);
  const [scheme, setScheme] = useState<Scheme>('light');
  const [applied, setApplied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [typeItem, setTypeItem] = useState<TypeItem>('body');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get('scheme');

    setSettings(parseTheme(params));

    if (linked === 'light' || linked === 'dark') {
      setScheme(linked);
      return;
    }

    if (document.documentElement.classList.contains('dark')) setScheme('dark');
  }, []);

  useEffect(() => {
    if (!applied) return;

    const timer = setTimeout(() => setApplied(false), 1500);

    return () => clearTimeout(timer);
  }, [applied]);

  const update = (patch: Partial<ThemeSettings>) => setSettings({ ...settings, ...patch });

  const typography = settings.typography;

  const updateTypography = (patch: Partial<TypographySettings>) => update({ typography: { ...typography, ...patch } });

  const setTypeValue = (field: keyof TypeValues, value: number) => {
    const override = { ...typography.overrides[typeItem], [field]: Number(value.toFixed(3)) };
    updateTypography({ overrides: { ...typography.overrides, [typeItem]: override } });
  };

  const resetTypeItem = () => {
    const overrides = { ...typography.overrides };
    delete overrides[typeItem];
    updateTypography({ overrides });
  };

  const typeName = (item: TypeItem) => (isControl(item) ? `${e.typography.control} ${item.slice('control-'.length)}` : item);
  const typeValues = resolveType(typography, typeItem);
  const typeFields = (isControl(typeItem) ? ['size', 'lineHeight'] : ['size', 'lineHeight', 'weight', 'tracking']) as (keyof TypeValues)[];

  const apply = () => {
    applyToSite(settings);
    setApplied(true);
  };

  const css = exportCss(settings);

  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.search = themeQuery(settings, scheme);
    url.hash = '';

    try {
      await navigator.clipboard.writeText(url.href);
    } catch {
      return;
    }

    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([`${css}\n`], { type: 'text/css' }));
    const link = document.createElement('a');

    link.href = url;
    link.download = 'vega-theme.css';
    link.click();
    URL.revokeObjectURL(url);
  };

  const scope = `${styles.scope} ${scheme}`;
  const vars = previewVars(settings, scheme) as CSSProperties;
  const step = radiusStep(settings.radius) ?? '';
  const customColor = `oklch(0.61 0.22 ${settings.hue})`;

  return (
    <div className={styles.editor}>
      <section aria-label={e.controls} className={styles.controls}>
        <div className={styles.group}>
          <Text id={`${id}-accent`} textStyle='label'>{e.accent}</Text>
          <div role='radiogroup' aria-labelledby={`${id}-accent`} className={styles.swatches}>
            {ACCENTS.map((color) => (
              <Radio
                key={color}
                name={`${id}-accent`}
                value={color}
                aria-label={t.colors[color]}
                checked={settings.accent === color}
                onChange={() => update({ accent: color })}
                className={styles.swatch}
                style={{ '--swatch': `var(--color-${color}-accent-500)` } as CSSProperties}
              />
            ))}
            <Radio
              name={`${id}-accent`}
              value='custom'
              aria-label={e.custom}
              checked={settings.accent === 'custom'}
              onChange={() => update({ accent: 'custom' })}
              className={`${styles.swatch} ${styles.custom}`}
              style={{ '--swatch': customColor } as CSSProperties}
            />
          </div>
          <div className={styles.row}>
            <Label htmlFor={`${id}-hue`} className={styles.rowLabel}>{e.hue}</Label>
            <Text textStyle='body-sm' className={styles.value} aria-hidden='true'>{settings.hue}°</Text>
          </div>
          <Slider min={0} max={360} step={1} variant='secondary' value={settings.hue} onChangeValue={(hue: number) => update({ hue, accent: 'custom' })}>
            <SliderTrack className={styles.hueTrack} />
            <SliderThumb>
              <SliderThumbInput id={`${id}-hue`} aria-valuetext={`${settings.hue}°`} />
              <SliderThumbIndicator />
            </SliderThumb>
          </Slider>
        </div>

        <div className={styles.group}>
          <div className={styles.row}>
            <Text id={`${id}-radius`} textStyle='label'>{e.radius}</Text>
            <Text textStyle='body-sm' className={styles.value}>{t.radii[step || 'custom']}</Text>
          </div>
          <SegmentedControl
            size='sm'
            variant='secondary'
            name={`${id}-radius`}
            aria-labelledby={`${id}-radius`}
            value={step}
            onChangeValue={(value) => update({ radius: RADIUS_VALUES[value as keyof typeof RADIUS_VALUES] })}
          >
            {RADII.map((value) => (
              <SegmentedControlItem key={value} value={value}>
                <SegmentedControlItemInput aria-label={t.radii[value]} />
                <span className={styles.glyph} style={{ '--glyph-radius': `${RADIUS_VALUES[value] * 1.5}px` } as CSSProperties} />
              </SegmentedControlItem>
            ))}
            <SegmentedControlIndicator />
          </SegmentedControl>
          <div className={styles.row}>
            <Label htmlFor={`${id}-fine`} className={styles.rowLabel}>{e.fineRadius}</Label>
            <Text textStyle='body-sm' className={styles.value} aria-hidden='true'>{settings.radius}px</Text>
          </div>
          <Slider min={0} max={10} step={0.5} value={settings.radius} onChangeValue={(radius: number) => update({ radius })}>
            <SliderTrack>
              <SliderRange />
            </SliderTrack>
            <SliderThumb>
              <SliderThumbInput id={`${id}-fine`} aria-valuetext={`${settings.radius}px`} />
              <SliderThumbIndicator />
            </SliderThumb>
          </Slider>
        </div>

        <div className={styles.group}>
          <Text id={`${id}-density`} textStyle='label'>{e.density}</Text>
          <SegmentedControl
            size='sm'
            variant='secondary'
            name={`${id}-density`}
            aria-labelledby={`${id}-density`}
            value={settings.density}
            onChangeValue={(value) => update({ density: value as ThemeSettings['density'] })}
          >
            {DENSITIES.map((value) => (
              <SegmentedControlItem key={value} value={value}>
                <SegmentedControlItemInput />
                {e.densities[value]}
              </SegmentedControlItem>
            ))}
            <SegmentedControlIndicator />
          </SegmentedControl>
        </div>

        <div className={styles.group}>
          <Text id={`${id}-typography`} textStyle='label'>{e.typography.title}</Text>
          <div className={styles.field}>
            <Label htmlFor={`${id}-font`} className={styles.rowLabel}>{e.typography.textFont}</Label>
            <Select size='sm' value={typography.font} onChangeValue={(font) => updateTypography({ font: font as TypographySettings['font'] })}>
              <SelectCombobox id={`${id}-font`}>
                <SelectValue />
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox>
                {[...FONT_PRESETS, 'custom'].map((font) => (
                  <SelectOption key={font} value={font}>{e.typography.fonts[font]}</SelectOption>
                ))}
              </SelectListbox>
            </Select>
            {typography.font === 'custom' && (
              <TextField size='sm'>
                <TextFieldInput aria-label={e.typography.fontStack} placeholder='Inter, sans-serif' value={typography.fontStack} onChange={(event) => updateTypography({ fontStack: event.target.value })} />
              </TextField>
            )}
          </div>
          <div className={styles.field}>
            <Label htmlFor={`${id}-heading-font`} className={styles.rowLabel}>{e.typography.headingFont}</Label>
            <Select size='sm' value={typography.headingFont} onChangeValue={(font) => updateTypography({ headingFont: font as TypographySettings['headingFont'] })}>
              <SelectCombobox id={`${id}-heading-font`}>
                <SelectValue />
                <SelectIcon><ChevronDownIcon /></SelectIcon>
              </SelectCombobox>
              <SelectListbox>
                {['same', ...FONT_PRESETS, 'custom'].map((font) => (
                  <SelectOption key={font} value={font}>{e.typography.fonts[font]}</SelectOption>
                ))}
              </SelectListbox>
            </Select>
            {typography.headingFont === 'custom' && (
              <TextField size='sm'>
                <TextFieldInput aria-label={e.typography.fontStack} placeholder='Georgia, serif' value={typography.headingFontStack} onChange={(event) => updateTypography({ headingFontStack: event.target.value })} />
              </TextField>
            )}
          </div>
          <div className={styles.field}>
            <Text id={`${id}-scale`} textStyle='body-sm' className={styles.rowLabel}>{e.typography.scale}</Text>
            <SegmentedControl
              size='sm'
              variant='secondary'
              name={`${id}-scale`}
              aria-labelledby={`${id}-scale`}
              aria-describedby={`${id}-scale-hint`}
              value={typography.scale}
              onChangeValue={(scale) => updateTypography({ scale: scale as TypographySettings['scale'] })}
            >
              {SCALES.map((value) => (
                <SegmentedControlItem key={value} value={value}>
                  <SegmentedControlItemInput />
                  {e.typography.scales[value]}
                </SegmentedControlItem>
              ))}
              <SegmentedControlIndicator />
            </SegmentedControl>
            <Text id={`${id}-scale-hint`} textStyle='caption' className={styles.value}>{e.typography.scaleHint}</Text>
          </div>
          <div className={styles.field}>
            <Text id={`${id}-heading-weight`} textStyle='body-sm' className={styles.rowLabel}>{e.typography.headingWeight}</Text>
            <SegmentedControl
              size='sm'
              variant='secondary'
              name={`${id}-heading-weight`}
              aria-labelledby={`${id}-heading-weight`}
              value={String(typography.headingWeight)}
              onChangeValue={(weight) => updateTypography({ headingWeight: Number(weight) })}
            >
              {HEADING_WEIGHTS.map((value) => (
                <SegmentedControlItem key={value} value={String(value)}>
                  <SegmentedControlItemInput />
                  {value}
                </SegmentedControlItem>
              ))}
              <SegmentedControlIndicator />
            </SegmentedControl>
          </div>
        </div>

        <div className={styles.group}>
          <div className={styles.row}>
            <Label size='sm' htmlFor={`${id}-type-item`}>{e.typography.item}</Label>
            {typography.overrides[typeItem] && (
              <Button size='sm' variant='secondary' appearance='transparent' onClick={resetTypeItem}>{e.typography.resetItem}</Button>
            )}
          </div>
          <Select size='sm' value={typeItem} onChangeValue={(item) => setTypeItem(item as TypeItem)}>
            <SelectCombobox id={`${id}-type-item`}>
              <SelectValue />
              <SelectIcon><ChevronDownIcon /></SelectIcon>
            </SelectCombobox>
            <SelectListbox>
              {TYPE_ITEMS.map((item) => (
                <SelectOption key={item} value={item}>{typeName(item)}</SelectOption>
              ))}
            </SelectListbox>
          </Select>
          {typeFields.map((field) => {
            const range = typeItem === 'display' && field === 'lineHeight' ? DISPLAY_LINE_HEIGHT : TYPE_RANGES[field];
            const valueText = `${typeValues[field]}${range.unit}`;

            return (
              <div key={field} className={styles.field}>
                <div className={styles.row}>
                  <Label htmlFor={`${id}-type-${field}`} className={styles.rowLabel}>{e.typography[field]}</Label>
                  <Text textStyle='body-sm' className={styles.value} aria-hidden='true'>{valueText}</Text>
                </div>
                <Slider min={range.min} max={range.max} step={range.step} value={typeValues[field]} onChangeValue={(value: number) => setTypeValue(field, value)}>
                  <SliderTrack>
                    <SliderRange />
                  </SliderTrack>
                  <SliderThumb>
                    <SliderThumbInput id={`${id}-type-${field}`} aria-valuetext={valueText} />
                    <SliderThumbIndicator />
                  </SliderThumb>
                </Slider>
              </div>
            );
          })}
        </div>

        <div className={styles.group}>
          <Text id={`${id}-scheme`} textStyle='label'>{e.scheme}</Text>
          <SegmentedControl
            size='sm'
            variant='secondary'
            name={`${id}-scheme`}
            aria-labelledby={`${id}-scheme`}
            value={scheme}
            onChangeValue={setScheme}
          >
            <SegmentedControlItem value='light'>
              <SegmentedControlItemInput />
              {e.light}
            </SegmentedControlItem>
            <SegmentedControlItem value='dark'>
              <SegmentedControlItemInput />
              {e.dark}
            </SegmentedControlItem>
            <SegmentedControlIndicator />
          </SegmentedControl>
        </div>

        <div className={styles.actions}>
          <Button size='sm' onClick={apply}>{applied ? e.applied : e.apply}</Button>
          <Button size='sm' variant='secondary' appearance='ghost' onClick={() => setSettings(DEFAULT_THEME)}>{e.reset}</Button>
        </div>
      </section>

      <section aria-label={e.preview} className={`${styles.canvas} ${scope}`} style={vars}>
        <Card size='md' appearance='outline' className={styles.card}>
          <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
            <div className={styles.cardHeader}>
              <Heading as='h2' textStyle='title'>{e.card.title}</Heading>
              <Text textStyle='body-sm' className={styles.muted}>{e.card.description}</Text>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-name`}>{e.card.name}</Label>
              <TextField>
                <TextFieldInput id={`${id}-name`} placeholder={e.card.namePlaceholder} />
              </TextField>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-url`}>{e.card.url}</Label>
              <TextField>
                <TextFieldInput id={`${id}-url`} defaultValue='acme' />
                <Text textStyle='body-sm' className={styles.suffix}>.vega.app</Text>
              </TextField>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${id}-region`}>{e.card.region}</Label>
              <Select>
                <SelectCombobox id={`${id}-region`}>
                  <SelectValue placeholder={e.card.regionPlaceholder} />
                  <SelectIcon><ChevronDownIcon /></SelectIcon>
                </SelectCombobox>
                <SelectListbox>
                  {e.card.regions.map((region) => (
                    <SelectOption key={region} value={region}>{region}</SelectOption>
                  ))}
                </SelectListbox>
              </Select>
            </div>
            <div className={styles.field}>
              <Text id={`${id}-plan`} textStyle='label'>{e.card.plan}</Text>
              <SegmentedControl name={`${id}-plan`} aria-labelledby={`${id}-plan`} defaultValue='Pro'>
                {e.card.plans.map((plan) => (
                  <SegmentedControlItem key={plan} value={plan}>
                    <SegmentedControlItemInput />
                    {plan}
                  </SegmentedControlItem>
                ))}
                <SegmentedControlIndicator />
              </SegmentedControl>
            </div>
            <div className={styles.toggle}>
              <Label htmlFor={`${id}-reports`}>{e.card.reports}</Label>
              <Switch>
                <SwitchInput id={`${id}-reports`} defaultChecked />
                <SwitchIndicator />
              </Switch>
            </div>
            <Checkbox className={styles.checkbox}>
              <CheckboxInput defaultChecked />
              <CheckboxIndicator>
                <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
              </CheckboxIndicator>
              {e.card.terms}
            </Checkbox>
            <div className={styles.buttons}>
              <Button type='button' variant='secondary' appearance='ghost'>{e.card.cancel}</Button>
              <Button type='submit'>{e.card.submit}</Button>
            </div>
          </form>
        </Card>

        <div className={styles.side}>
          <nav aria-label={e.tabs.label} className={styles.tabs}>
            {e.tabs.items.map((item, index) => (
              <Button
                key={item}
                size='sm'
                variant={index === 1 ? 'primary' : 'secondary'}
                appearance={index === 1 ? 'ghost' : 'transparent'}
                aria-current={index === 1 ? 'page' : undefined}
              >
                {item}
              </Button>
            ))}
          </nav>

          <Alert variant='warning'>
            <AlertIcon><TriangleAlertIcon /></AlertIcon>
            <AlertMain>
              <AlertTitle>{e.alert.title}</AlertTitle>
              <AlertContent>{e.alert.description}</AlertContent>
            </AlertMain>
          </Alert>

          <div className={styles.tableWrap}>
            <Table className={styles.table}>
              <TableHead>
                <TableRow>
                  <TableHeading scope='col'>{e.table.member}</TableHeading>
                  <TableHeading scope='col'>{e.table.role}</TableHeading>
                  <TableHeading scope='col'>{e.table.status}</TableHeading>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableData>
                    <div className={styles.member}>
                      <Avatar size='sm' aria-hidden='true'><AvatarFallback>AP</AvatarFallback></Avatar>
                      <div className={styles.memberText}>
                        <Text textStyle='label'>{e.table.name}</Text>
                        <Text textStyle='caption' className={styles.muted}>{e.table.email}</Text>
                      </div>
                    </div>
                  </TableData>
                  <TableData>{e.table.admin}</TableData>
                  <TableData><Badge variant='success'>{e.table.active}</Badge></TableData>
                </TableRow>
                <TableRow>
                  <TableData>
                    <div className={styles.member}>
                      <Avatar size='sm' variant='secondary' aria-hidden='true'><AvatarFallback>LM</AvatarFallback></Avatar>
                      <div className={styles.memberText}>
                        <Text textStyle='label'>{e.table.second}</Text>
                        <Text textStyle='caption' className={styles.muted}>{e.table.secondEmail}</Text>
                      </div>
                    </div>
                  </TableData>
                  <TableData>{e.table.editor}</TableData>
                  <TableData><Badge variant='info'>{e.table.invited}</Badge></TableData>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className={styles.field}>
            <div className={styles.row}>
              <Text id={`${id}-usage`} textStyle='label'>{e.usage.label}</Text>
              <Text textStyle='body-sm' className={styles.muted}>{e.usage.value}</Text>
            </div>
            <Meter value={64} max={100} aria-valuetext={e.usage.value} aria-labelledby={`${id}-usage`}>
              <MeterTrack />
            </Meter>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button size='sm' variant='secondary' appearance='ghost' className={styles.danger}>{e.dialog.trigger}</Button>
            </DialogTrigger>
            <DialogContent aria-labelledby={`${id}-dialog`} aria-describedby={`${id}-dialog-text`} className={scope} style={vars}>
              <div className={styles.dialogHeader}>
                <Heading id={`${id}-dialog`} as='h2' textStyle='title'>{e.dialog.title}</Heading>
                <DialogClose asChild>
                  <Button square aria-label={e.dialog.close} variant='secondary' appearance='ghost' style={CLOSE_STYLE}>
                    <Icon size='xs'><XIcon strokeWidth={2.5} /></Icon>
                  </Button>
                </DialogClose>
              </div>
              <Text id={`${id}-dialog-text`} textStyle='body' className={styles.muted}>{e.dialog.description}</Text>
              <div className={`${styles.buttons} ${styles.dialogActions}`}>
                <DialogClose asChild>
                  <Button variant='secondary' appearance='ghost'>{e.dialog.cancel}</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button>{e.dialog.confirm}</Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <Card size='md' appearance='outline' className={`${styles.card} ${styles.typeCard}`}>
          <div className={styles.cardHeader}>
            <Heading as='h2' textStyle='title'>{e.typography.styles}</Heading>
            <Text textStyle='body-sm' className={styles.muted}>{e.typography.hint}</Text>
          </div>
          <div className={styles.typeList}>
            {TEXT_STYLES.map((item) => (
              <button key={item} type='button' aria-pressed={typeItem === item} className={styles.typeRow} onClick={() => setTypeItem(item)}>
                <span className={styles.typeMeta}>
                  <Text textStyle='label-sm'>{item}</Text>
                  <Text textStyle='caption' className={styles.muted}>{formatType(item, resolveType(typography, item))}</Text>
                </span>
                <Text textStyle={item} className={styles.typeSample}>{e.typography.sample}</Text>
              </button>
            ))}
          </div>
          <Heading as='h3' textStyle='title-sm'>{e.typography.controls}</Heading>
          <div className={styles.typeList}>
            {CONTROL_SIZES.map((size) => {
              const item: TypeItem = `control-${size}`;

              return (
                <button key={item} type='button' aria-pressed={typeItem === item} className={styles.typeRow} onClick={() => setTypeItem(item)}>
                  <span className={styles.typeMeta}>
                    <Text textStyle='label-sm'>{size}</Text>
                    <Text textStyle='caption' className={styles.muted}>{formatType(item, resolveType(typography, item))}</Text>
                  </span>
                  <span className={styles.typeSample} style={controlStyle(item)}>{e.typography.controlSample}</span>
                </button>
              );
            })}
          </div>
        </Card>
      </section>

      <section aria-labelledby={`${id}-css`} className={styles.export}>
        <div className={styles.exportHeader}>
          <Heading id={`${id}-css`} as='h2' textStyle='title'>{e.css}</Heading>
          <Text textStyle='body-sm' className={styles.hint}>{e.cssHint}</Text>
          <div className={styles.share}>
            <Button size='sm' variant='secondary' appearance='ghost' onClick={copyLink}>
              <Icon size='xs'>{linkCopied ? <Check /> : <Link />}</Icon>
              {linkCopied ? e.linkCopied : e.copyLink}
            </Button>
            <Button size='sm' variant='secondary' appearance='ghost' onClick={download}>
              <Icon size='xs'><Download /></Icon>
              {e.download}
            </Button>
            <VisuallyHidden role='status'>
              {linkCopied ? e.linkCopied : ''}
            </VisuallyHidden>
          </div>
        </div>
        <CodeBlock code={css} />
      </section>
    </div>
  );
};
