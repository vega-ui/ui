import { getReleaseMetadata, ReleaseScreen } from '@/screens/ReleaseScreen';

export const metadata = getReleaseMetadata('ru');

export default function Page() {
  return <ReleaseScreen locale='ru' />;
}
