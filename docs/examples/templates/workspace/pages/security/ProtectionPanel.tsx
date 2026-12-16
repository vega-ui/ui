import { useId, useState } from 'react';
import {
  Alert,
  AlertContent,
  AlertIcon,
  Button,
  Code,
  Heading,
  Icon,
  Label,
  Separator,
  Switch,
  SwitchIndicator,
  SwitchInput,
  Text,
} from '@vega-ui/react';
import { QrCodeIcon, TriangleAlertIcon } from '@vega-ui/icons';
import type { Security } from '../../data';
import { useWorkspace } from '../../lib/context';
import { CloseButton, Panel } from '../../parts/common';
import { ResponsiveDialog, ResponsiveDialogClose, ResponsiveDialogContent } from '../../parts/ResponsiveDialog';
import { CopyButton } from '../../parts/CopyButton';

const SETUP_KEY = 'JBSW Y3DP EHPK 3PXP';
const recoveryCodes = ['7KQ2-M9XD', 'P4TA-2LWN', 'H8VC-Q3RJ', 'Z6NE-5YBF', 'D2GU-8KMS', 'R9WX-4TPC', 'B5LF-7QZH', 'N3JY-6DVA'];

interface SettingRowProps {
  id: string
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange(checked: boolean): void
}

function SettingRow({ id, label, description, checked, disabled, onChange }: SettingRowProps) {
  return (
    <div className='workspaceSettingRow'>
      <div className='workspaceStack'>
        <Label size='sm' htmlFor={id}>{label}</Label>
        <Text id={`${id}-description`} textStyle='caption' className='workspaceMuted'>{description}</Text>
      </div>
      <Switch size='sm'>
        <SwitchInput id={id} checked={checked} disabled={disabled} aria-describedby={`${id}-description`} onChange={(event) => onChange(event.target.checked)} />
        <SwitchIndicator />
      </Switch>
    </div>
  );
}

interface SetupDialogProps {
  open: boolean
  onChangeOpen(open: boolean): void
  onEnabled(): void
}

function SetupDialog({ open, onChangeOpen, onEnabled }: SetupDialogProps) {
  const titleId = useId();

  return (
    <ResponsiveDialog open={open} onChangeOpen={onChangeOpen}>
      <ResponsiveDialogContent aria-labelledby={titleId} className='workspaceDialog'>
        <div className='workspaceDialogHeader'>
          <Heading id={titleId} as='h2' textStyle='title'>Set up two-factor authentication</Heading>
          <ResponsiveDialogClose asChild>
            <CloseButton />
          </ResponsiveDialogClose>
        </div>
        <div className='workspaceQrRow'>
          <div className='workspaceQr' role='img' aria-label='QR code for your authenticator app'>
            <Icon size='xl'><QrCodeIcon /></Icon>
          </div>
          <div className='workspaceStack workspaceQrText'>
            <Text textStyle='label'>1. Scan with your authenticator app</Text>
            <Text textStyle='caption' className='workspaceMuted'>Or type this setup key by hand:</Text>
            <div className='workspaceCodeRow'>
              <Code textStyle='body-sm' className='workspaceCode'>{SETUP_KEY}</Code>
              <CopyButton value={SETUP_KEY.replaceAll(' ', '')} label='Copy setup key' />
            </div>
          </div>
        </div>
        <Separator />
        <div className='workspaceStack workspaceGapMd'>
          <div className='workspaceSplit'>
            <Text textStyle='label'>2. Save your recovery codes</Text>
            <CopyButton value={recoveryCodes.join('\n')} label='Copy recovery codes' />
          </div>
          <Code textStyle='body-sm' className='workspaceRecovery'>
            {recoveryCodes.map((code) => <span key={code}>{code}</span>)}
          </Code>
          <Alert variant='warning'>
            <AlertIcon><TriangleAlertIcon /></AlertIcon>
            <AlertContent>
              <Text textStyle='body-sm'>Each code works once. Store them somewhere safe: they are the only way in if you lose your phone.</Text>
            </AlertContent>
          </Alert>
        </div>
        <div className='workspaceDialogFooter'>
          <ResponsiveDialogClose asChild>
            <Button size='sm' variant='secondary' appearance='ghost'>Cancel</Button>
          </ResponsiveDialogClose>
          <Button size='sm' onClick={onEnabled}>I saved the codes, turn on</Button>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

interface ProtectionPanelProps {
  security: Security
  onSaved(security: Security): void
}

export function ProtectionPanel({ security, onSaved }: ProtectionPanelProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [setupOpen, setSetupOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const setFlags = async (flags: Partial<Pick<Security, 'twoFactor' | 'loginAlerts'>>) => {
    setPending(true);
    onSaved(await api.setSecurityFlags(flags));
    setPending(false);
  };

  const changeTwoFactor = async (checked: boolean) => {
    if (checked) {
      setSetupOpen(true);
      return;
    }
    await setFlags({ twoFactor: false });
    notify({ tone: 'info', title: 'Two-factor authentication is off', description: 'Sign-ins now need only your password.' });
  };

  const enable = async () => {
    setSetupOpen(false);
    await setFlags({ twoFactor: true });
    notify({ tone: 'success', title: 'Two-factor authentication is on', description: 'You will be asked for a code on new devices.' });
  };

  const changeAlerts = async (checked: boolean) => {
    await setFlags({ loginAlerts: checked });
    notify({ tone: 'success', title: checked ? 'Login alerts on' : 'Login alerts off' });
  };

  return (
    <Panel title='Sign-in protection' description='Extra checks when someone signs in to your account.'>
      <div className='workspaceSettingList'>
        <SettingRow
          id={`${id}-two-factor`}
          label='Two-factor authentication'
          description='Ask for a code from an authenticator app on new devices.'
          checked={security.twoFactor}
          disabled={pending}
          onChange={changeTwoFactor}
        />
        <Separator />
        <SettingRow
          id={`${id}-alerts`}
          label='Login alerts'
          description='Email me when my account is used on a new device or browser.'
          checked={security.loginAlerts}
          disabled={pending}
          onChange={changeAlerts}
        />
      </div>
      <SetupDialog open={setupOpen} onChangeOpen={setSetupOpen} onEnabled={enable} />
    </Panel>
  );
}
