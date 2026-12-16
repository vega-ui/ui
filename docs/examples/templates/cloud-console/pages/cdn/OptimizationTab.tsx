import { useId } from 'react';
import { Card } from '@vega-ui/react';
import type { ConfigTabProps } from '../../cdn';
import { CardHeader } from '../../parts/common';
import { Segmented, SliderField, SwitchRow, TokenInput } from '../../parts/controls';
import { CheckboxField } from '../../parts/fields';

const minifyTargets = [{ id: 'html', label: 'HTML' }, { id: 'css', label: 'CSS' }, { id: 'js', label: 'JavaScript' }];

export function OptimizationTab({ draft, onChange }: ConfigTabProps) {
  const id = useId();
  const compressing = draft.gzip || draft.brotli;

  return (
    <div className='cloudConsoleCdnColumns'>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-compression`}>
          <CardHeader id={`${id}-compression`} title='Compression' description='Applied at the edge when the client supports it.' />
          <SwitchRow label='Brotli' description='Smallest output for text, preferred when supported' checked={draft.brotli} onChange={(brotli) => onChange({ brotli })} />
          <SwitchRow label='Gzip' description='Fallback for older clients' checked={draft.gzip} onChange={(gzip) => onChange({ gzip })} />
          <TokenInput
            label='Content types'
            values={draft.contentTypes}
            placeholder='text/plain'
            hint='Images and video are already compressed.'
            disabled={!compressing}
            validate={(value) => (/^[a-z]+\/[a-z0-9.+-]+$/.test(value) ? '' : 'Use a media type like text/plain.')}
            onChange={(contentTypes) => onChange({ contentTypes })}
          />
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-minify`}>
          <CardHeader id={`${id}-minify`} title='Minification' description='Strips whitespace and comments from text responses.' />
          <div className='cloudConsoleCheckRow'>
            {minifyTargets.map((target) => (
              <CheckboxField key={target.id} checked={draft.minify.includes(target.id)} onChange={(event) => onChange({ minify: event.currentTarget.checked ? [...draft.minify, target.id] : draft.minify.filter((item) => item !== target.id) })}>
                {target.label}
              </CheckboxField>
            ))}
          </div>
        </Card>
      </div>
      <div className='cloudConsoleSettingsForm'>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-images`}>
          <CardHeader id={`${id}-images`} title='Image optimization' description='Converts and resizes images on the fly, cached per variant.' />
          <SwitchRow label='Optimize images' checked={draft.images} onChange={(images) => onChange({ images })} />
          <Segmented label='Format' value={draft.imageFormat} disabled={!draft.images} options={[{ value: 'auto', label: 'Best for client' }, { value: 'webp', label: 'WebP' }, { value: 'avif', label: 'AVIF' }]} onChange={(imageFormat) => onChange({ imageFormat })} />
          <SliderField label='Quality' value={draft.quality} min={40} max={100} step={5} disabled={!draft.images} format={(value) => `${value}`} hint='80 is visually lossless for most photos.' onChange={(quality) => onChange({ quality })} />
          <SwitchRow label='Resize with ?w= and ?h=' description='Width and height query parameters, up to 4096 px' checked={draft.resize} disabled={!draft.images} onChange={(resize) => onChange({ resize })} />
        </Card>
        <Card size='sm' className='cloudConsoleCard' aria-labelledby={`${id}-protocols`}>
          <CardHeader id={`${id}-protocols`} title='Protocols' />
          <SwitchRow label='HTTP/3' description='QUIC transport, faster on mobile networks' checked={draft.http3} onChange={(http3) => onChange({ http3 })} />
          <SwitchRow label='Early hints' description='Send 103 responses so browsers preload assets sooner' checked={draft.earlyHints} onChange={(earlyHints) => onChange({ earlyHints })} />
        </Card>
      </div>
    </div>
  );
}
