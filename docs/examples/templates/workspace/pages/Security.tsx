import { useResource } from '../lib/useResource';
import { LoadError, PageHeader, SkeletonPanel } from '../parts/common';
import { ApiKeysPanel } from './security/ApiKeysPanel';
import { PasswordPanel } from './security/PasswordPanel';
import { ProtectionPanel } from './security/ProtectionPanel';
import { SessionsPanel } from './security/SessionsPanel';

function SecuritySkeleton() {
  return (
    <div className='workspaceSections'>
      <SkeletonPanel title='Password' description='Checking when it was last changed…' rows={1} />
      <SkeletonPanel title='Sign-in protection' description='Extra checks when someone signs in to your account.' rows={2} />
      <SkeletonPanel title='API keys' description='Keys act as you. Keep them out of code you share.' rows={3} />
      <SkeletonPanel title='Active sessions' description='Devices signed in to your account right now.' rows={3} />
    </div>
  );
}

export function SecurityPage() {
  const { state, retry, update } = useResource('security');

  return (
    <>
      <PageHeader title='Security' description='Password, two-factor authentication, API keys and sessions.' />
      {state.status === 'error' && <LoadError title='Could not load security settings' message={state.message} onRetry={retry} />}
      {state.status === 'loading' && <SecuritySkeleton />}
      {state.status === 'ready' && (
        <div className='workspaceSections'>
          <PasswordPanel security={state.data} onSaved={update} />
          <ProtectionPanel security={state.data} onSaved={update} />
          <ApiKeysPanel security={state.data} onSaved={update} />
          <SessionsPanel security={state.data} onSaved={update} />
        </div>
      )}
    </>
  );
}
