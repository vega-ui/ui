import { useId, useState } from 'react';
import {
  Badge,
  Card,
  Icon,
  Label,
  Meter,
  MeterTrack,
  Slider,
  SliderRange,
  SliderThumb,
  SliderThumbIndicator,
  SliderThumbInput,
  SliderTrack,
  Text,
} from '@vega-ui/react';
import { FileCodeIcon } from '@vega-ui/icons';
import { formatCount, type Artifact } from '../data';
import { Blocks } from './Blocks';

const limit = 2_000_000;
const compactCount = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('en-US', { style: 'percent' });

function MeterPreview({ version }: { version: number }) {
  const sliderId = useId();
  const [used, setUsed] = useState(1_684_120);
  const share = used / limit;
  const warns = version >= 1;
  const warning = warns && share >= 0.8;
  const label = version >= 2 ? `${compactCount.format(used)} of ${compactCount.format(limit)} this month` : `${formatCount.format(used)} of ${formatCount.format(limit)}`;

  return (
    <div className='aiChatPreview'>
      <div className='aiChatPreviewCanvas'>
        <Card size='sm' className='aiChatPreviewCard'>
          <div className='aiChatPreviewHeader'>
            <Text textStyle='label'>API requests</Text>
            {warning && <Badge variant='warning' appearance='ghost'>Near limit</Badge>}
          </div>
          <Meter value={used} max={limit} high={warns ? limit * 0.8 : undefined} optimum={warns ? 0 : undefined} aria-label='API requests'>
            <MeterTrack />
          </Meter>
          <Text textStyle='body-sm' className='aiChatMuted aiChatNumber'>{label}</Text>
        </Card>
        {version >= 2 && (
          <div className='aiChatPreviewCompact'>
            <Text textStyle='caption' className='aiChatMuted'>Compact</Text>
            <div className='aiChatPreviewCompactRow'>
              <Text textStyle='caption' className='aiChatNumber'>{percent.format(share)}</Text>
              <Meter value={used} max={limit} high={limit * 0.8} optimum={0} size='sm' aria-label='API requests, compact'>
                <MeterTrack />
              </Meter>
            </div>
          </div>
        )}
      </div>
      <div className='aiChatPreviewControl'>
        <Label htmlFor={sliderId} size='sm'>Simulated usage</Label>
        <Slider size='sm' min={0} max={limit} step={10_000} value={used} onChangeValue={setUsed} className='aiChatPreviewSlider'>
          <SliderTrack>
            <SliderRange />
          </SliderTrack>
          <SliderThumb>
            <SliderThumbInput id={sliderId} aria-valuetext={`${formatCount.format(used)} requests`} />
            <SliderThumbIndicator />
          </SliderThumb>
        </Slider>
        <Text textStyle='caption' className='aiChatMuted aiChatNumber aiChatPreviewValue'>{percent.format(share)}</Text>
      </div>
    </div>
  );
}

function NoPreview({ title }: { title: string }) {
  return (
    <div className='aiChatPreviewEmpty'>
      <span className='aiChatEmptyIcon' aria-hidden='true'><Icon><FileCodeIcon /></Icon></span>
      <Text textStyle='label'>No preview for this file</Text>
      <Text textStyle='body-sm' className='aiChatMuted aiChatBreak'>{`${title} has no visual output. Open the Code tab to read it.`}</Text>
    </div>
  );
}

interface ArtifactPreviewProps {
  artifact: Artifact
  version: number
  onCopy: (text: string) => void
}

export function ArtifactPreview({ artifact, version, onCopy }: ArtifactPreviewProps) {
  const current = artifact.versions[version];

  if (artifact.template === 'usage-meter') return <MeterPreview version={version} />;

  if (current?.blocks) {
    return (
      <div className='aiChatDocument'>
        <Blocks blocks={current.blocks} onCopy={onCopy} />
      </div>
    );
  }

  return <NoPreview title={artifact.title} />;
}
