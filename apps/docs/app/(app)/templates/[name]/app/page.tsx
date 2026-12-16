import { getTemplateAppMetadata, TemplateAppScreen } from '@/screens/TemplateAppScreen';
import { getTemplateParams, type TemplateParams } from '@/screens/TemplateScreen';

export const dynamicParams = false;

export const generateStaticParams = getTemplateParams;

export const generateMetadata = ({ params }: { params: Promise<TemplateParams> }) => getTemplateAppMetadata('en', params);

export default function Page({ params }: { params: Promise<TemplateParams> }) {
  return <TemplateAppScreen locale='en' params={params} />;
}
