import { Alert, AlertContent, AlertIcon, Button, Icon, Spinner, Text } from '@vega-ui/react';
import { RotateCwIcon, WifiOffIcon } from '@vega-ui/icons';
import { useConsoleDispatch, useLive } from '../../lib/store';
import { clockTime } from '../../format';

export function LiveBanner() {
  const { connection, asOf } = useLive();
  const dispatch = useConsoleDispatch();
  if (connection !== 'offline' && connection !== 'reconnecting') return null;

  const stamp = asOf === null ? 'the last update' : clockTime.format(asOf);
  const offline = connection === 'offline';

  return (
    <Alert variant={offline ? 'warning' : 'info'} role='status' className='cloudConsoleAlert'>
      <AlertIcon>{offline ? <WifiOffIcon /> : <RotateCwIcon />}</AlertIcon>
      <AlertContent>
        <Text>{offline ? 'Live updates stopped' : 'Reconnecting to the metrics stream…'}</Text>
        <Text textStyle='body-sm'>
          {offline ? `Numbers are frozen as of ${stamp}. Running operations continue on the servers.` : `Showing data as of ${stamp} until the stream is back.`}
        </Text>
      </AlertContent>
      {offline && (
        <Button size='sm' variant='secondary' appearance='ghost' className='cloudConsoleAlertAction' onClick={() => dispatch({ type: 'reconnect' })}>
          <Icon size='sm'><RotateCwIcon /></Icon>
          Retry
        </Button>
      )}
      {!offline && <Spinner size={3} aria-label='Reconnecting' className='cloudConsoleAlertAction' />}
    </Alert>
  );
}
