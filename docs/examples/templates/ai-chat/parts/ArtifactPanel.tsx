import { useId, useState } from 'react';
import { Button, Heading, Icon, Separator, Tabs, TabsList, TabsPanel, TabsTab, Text, Toolbar } from '@vega-ui/react';
import { ChevronLeftIcon, ChevronRightIcon, CopyIcon, DownloadIcon } from '@vega-ui/icons';
import type { Artifact } from '../data';
import { artifactHues } from '../hues';
import { ArtifactPreview } from './ArtifactPreview';
import { artifactIcon } from './AssistantMessage';
import { CloseButton, ToolbarHint } from './Controls';
import { DataChart } from './DataChart';
import { DataGrid } from './DataGrid';
import { SyntaxCode } from './SyntaxCode';

interface ArtifactPanelProps {
  artifact: Artifact
  version: number
  onVersion: (version: number) => void
  onCopy: (text: string) => void
  onDownload: (artifact: Artifact, version: number) => void
  onClose: () => void
}

export function ArtifactPanel({ artifact, version, onVersion, onCopy, onDownload, onClose }: ArtifactPanelProps) {
  const titleId = useId();
  const [tab, setTab] = useState(artifact.kind === 'table' ? 'table' : 'preview');
  const total = artifact.versions.length;
  const current = artifact.versions[version] ?? artifact.versions[total - 1];
  const lines = current.code.split('\n');
  const table = artifact.kind === 'table' ? current.table : undefined;

  return (
    <section className='aiChatArtifactPanel' aria-labelledby={titleId}>
      <header className='aiChatArtifactHeader'>
        <span className='aiChatArtifactIcon' data-hue={artifactHues[artifact.kind]} aria-hidden='true'>
          <Icon size='sm'>{artifactIcon(artifact.kind)}</Icon>
        </span>
        <div className='aiChatArtifactTitle'>
          <Heading id={titleId} as='h2' textStyle='label' className='aiChatTruncate'>{artifact.title}</Heading>
          <Text textStyle='caption' className='aiChatMuted aiChatTruncate'>{current.summary}</Text>
        </div>
        <CloseButton label='Close artifact' onClick={onClose} />
      </header>
      <Tabs size='sm' value={tab} onChangeValue={setTab} className='aiChatArtifactTabs'>
        <div className='aiChatArtifactBar'>
          {table ? (
            <TabsList aria-label='View'>
              <TabsTab value='table'>Table</TabsTab>
              <TabsTab value='chart'>Chart</TabsTab>
              <TabsTab value='code'>CSV</TabsTab>
            </TabsList>
          ) : (
            <TabsList aria-label='View'>
              <TabsTab value='preview'>Preview</TabsTab>
              <TabsTab value='code'>Code</TabsTab>
            </TabsList>
          )}
          <Toolbar aria-label='Artifact actions' className='aiChatArtifactActions'>
            <ToolbarHint label='Previous version'>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Previous version' disabled={version === 0} onClick={() => onVersion(version - 1)}>
                <Icon size='sm' className='aiChatMirror'><ChevronLeftIcon /></Icon>
              </Button>
            </ToolbarHint>
            <Text textStyle='caption' className='aiChatVersion aiChatNumber' aria-live='polite'>{`v${version + 1} of ${total}`}</Text>
            <ToolbarHint label='Next version'>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label='Next version' disabled={version === total - 1} onClick={() => onVersion(version + 1)}>
                <Icon size='sm' className='aiChatMirror'><ChevronRightIcon /></Icon>
              </Button>
            </ToolbarHint>
            <Separator orientation='vertical' className='aiChatToolbarSeparator' />
            <ToolbarHint label='Copy'>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Copy ${artifact.title}`} onClick={() => onCopy(current.code)}>
                <Icon size='sm'><CopyIcon /></Icon>
              </Button>
            </ToolbarHint>
            <ToolbarHint label='Download'>
              <Button square size='sm' variant='secondary' appearance='transparent' aria-label={`Download ${artifact.title}`} onClick={() => onDownload(artifact, version)}>
                <Icon size='sm'><DownloadIcon /></Icon>
              </Button>
            </ToolbarHint>
          </Toolbar>
        </div>
        {table ? (
          <>
            <TabsPanel value='table' className='aiChatArtifactBody aiChatArtifactBodyFixed'>
              <DataGrid key={version} table={table} label={`${artifact.title}, version ${version + 1}`} />
            </TabsPanel>
            <TabsPanel value='chart' className='aiChatArtifactBody'>
              <DataChart key={version} table={table} />
            </TabsPanel>
          </>
        ) : (
          <TabsPanel value='preview' className='aiChatArtifactBody'>
            <ArtifactPreview key={version} artifact={artifact} version={version} onCopy={onCopy} />
          </TabsPanel>
        )}
        <TabsPanel value='code' className='aiChatArtifactBody'>
          <pre dir='ltr' className='aiChatCodeView' tabIndex={0} aria-label={`${artifact.title}, version ${version + 1}`}>
            <span className='aiChatLineNumbers' aria-hidden='true'>
              {lines.map((line, index) => <span key={index}>{index + 1}</span>)}
            </span>
            <SyntaxCode code={current.code} language={artifact.language} className='aiChatCodeViewText' />
          </pre>
        </TabsPanel>
      </Tabs>
    </section>
  );
}
