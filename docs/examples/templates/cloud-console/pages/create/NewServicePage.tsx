import { Heading, Text } from '@vega-ui/react';
import { StartCards } from '../services/StartCards';

export function NewServicePage() {
  return (
    <div className='cloudConsolePage'>
      <div className='cloudConsolePageHeader'>
        <div className='cloudConsoleStack cloudConsoleShrink'>
          <Heading as='h1' textStyle='title' className='cloudConsoleLargeTitle'>New</Heading>
          <Text textStyle='body-sm' className='cloudConsoleMuted'>What do you want to run?</Text>
        </div>
      </div>
      <StartCards />
    </div>
  );
}
