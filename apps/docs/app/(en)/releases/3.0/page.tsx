import { getReleaseMetadata, ReleaseScreen } from '@/screens/ReleaseScreen';

export const metadata = getReleaseMetadata('en');

export default function Page() {
  return <ReleaseScreen locale='en' />;
}
