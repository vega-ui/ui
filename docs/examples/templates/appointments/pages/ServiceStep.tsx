import { useId, useState } from 'react';
import {
  Badge,
  CheckboxCard,
  CheckboxCardContent,
  CheckboxCardControl,
  CheckboxCardControlInput,
  CheckboxCardDescription,
  CheckboxCardTitle,
  CheckboxCheckedIcon,
  CheckboxIndicator,
  Fieldset,
  FieldsetLegend,
  Heading,
  Icon,
  Radio,
  Skeleton,
  Text,
  TextField,
  TextFieldInput,
} from '@vega-ui/react';
import { CheckIcon, ClockIcon, MapPinIcon, SearchIcon, VideoIcon } from '@vega-ui/icons';
import { addOns, type Service } from '../data';
import { formatDuration, formatMoney, plural } from '../dates';
import type { RequestState } from '../hooks/useRequest';
import { EmptyState } from '../parts/EmptyState';
import { LoadError } from '../parts/LoadError';

interface ServiceStepProps {
  request: RequestState<Service[]>
  serviceId: string
  onChangeService: (serviceId: string) => void
  addOnIds: string[]
  onChangeAddOns: (addOnIds: string[]) => void
}

function ServiceSkeleton() {
  return (
    <div className='appointmentsChoices' aria-hidden='true'>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className='appointmentsChoice'>
          <Skeleton className='appointmentsRadioSkeleton' />
          <span className='appointmentsChoiceBody'>
            <Text textStyle='label'><Skeleton>Product strategy session</Skeleton></Text>
            <Text textStyle='body-sm'><Skeleton>A focused walk-through of your best work.</Skeleton></Text>
            <Text textStyle='body-sm'><Skeleton>45 min · Online</Skeleton></Text>
          </span>
          <Text textStyle='label'><Skeleton>$60</Skeleton></Text>
        </div>
      ))}
    </div>
  );
}

function ServiceChoice({ service, name, checked, onCheck }: { service: Service, name: string, checked: boolean, onCheck: () => void }) {
  const id = useId();

  return (
    <label className='appointmentsChoice'>
      <Radio size='sm' name={name} value={service.id} checked={checked} onChange={onCheck} aria-describedby={`${id}-meta`} className='appointmentsChoiceControl' />
      <span className='appointmentsChoiceBody'>
        <span className='appointmentsChoiceTitle'>
          <Text textStyle='label' className='appointmentsWrap'>{service.name}</Text>
          {service.popular && <Badge variant='neutral' appearance='ghost'>Popular</Badge>}
        </span>
        {service.description && <Text textStyle='body-sm' className='appointmentsMuted appointmentsWrap'>{service.description}</Text>}
        <Text id={`${id}-meta`} textStyle='body-sm' className='appointmentsMuted appointmentsMeta'>
          <span className='appointmentsInline'><Icon size='xs' aria-hidden='true'><ClockIcon /></Icon>{formatDuration(service.duration)}</span>
          <span className='appointmentsInline'><Icon size='xs' aria-hidden='true'>{service.online ? <VideoIcon /> : <MapPinIcon />}</Icon>{service.online ? 'Online' : 'At the studio'}</span>
        </Text>
      </span>
      <Text textStyle='label' className='appointmentsNumeric appointmentsPrice'>{formatMoney(service.price)}</Text>
    </label>
  );
}

export function ServiceStep({ request, serviceId, onChangeService, addOnIds, onChangeAddOns }: ServiceStepProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const services = request.data ?? [];
  const search = query.trim().toLocaleLowerCase();
  const matches = services.filter((service) => service.name.toLocaleLowerCase().includes(search));

  const toggleAddOn = (addOnId: string, checked: boolean) => {
    if (checked) {
      onChangeAddOns([...addOnIds, addOnId]);
      return;
    }
    onChangeAddOns(addOnIds.filter((item) => item !== addOnId));
  };

  return (
    <section aria-labelledby={`${id}-title`} className='appointmentsStep'>
      <div className='appointmentsStepHeader'>
        <Heading id={`${id}-title`} as='h1' textStyle='title-lg'>Choose a service</Heading>
        <Text textStyle='body' className='appointmentsMuted'>One-to-one sessions with independent specialists. Pay after the session.</Text>
      </div>

      {request.status === 'error' && <LoadError title='Services didn’t load' message={request.error} onRetry={request.retry} />}

      {request.status !== 'error' && (
        <div className='appointmentsStack appointmentsGapLarge' aria-busy={request.status === 'loading'}>
          <TextField size='sm' className='appointmentsSearch'>
            <Icon size='sm' aria-hidden='true' className='appointmentsSearchIcon'><SearchIcon /></Icon>
            <TextFieldInput
              type='search'
              aria-label='Search services'
              placeholder={request.status === 'ready' ? `Search ${plural(services.length, 'service', 'services')}` : 'Search services'}
              value={query}
              disabled={request.status !== 'ready'}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </TextField>

          {request.status === 'loading' && <ServiceSkeleton />}

          {request.status === 'ready' && matches.length === 0 && (
            <EmptyState icon={<SearchIcon />} title='No services match'>
              Nothing is called “{query.trim()}”. Try a shorter word, like “review”.
            </EmptyState>
          )}

          {request.status === 'ready' && matches.length > 0 && (
            <div role='radiogroup' aria-label='Service' className='appointmentsChoices'>
              {matches.map((service) => (
                <ServiceChoice key={service.id} service={service} name={`${id}-service`} checked={service.id === serviceId} onCheck={() => onChangeService(service.id)} />
              ))}
            </div>
          )}

          {request.status === 'ready' && (
            <Fieldset className='appointmentsFieldset'>
              <FieldsetLegend>Add-ons</FieldsetLegend>
              <div className='appointmentsAddOns'>
                {addOns.map((addOn) => (
                  <CheckboxCard key={addOn.id} size='sm' className='appointmentsAddOn'>
                    <CheckboxCardContent>
                      <CheckboxCardTitle>{addOn.name} · {formatMoney(addOn.price)}</CheckboxCardTitle>
                      <CheckboxCardDescription>{addOn.description}</CheckboxCardDescription>
                    </CheckboxCardContent>
                    <CheckboxCardControl>
                      <CheckboxCardControlInput
                        name='addOns'
                        value={addOn.id}
                        checked={addOnIds.includes(addOn.id)}
                        onChange={(event) => toggleAddOn(addOn.id, event.currentTarget.checked)}
                      />
                      <CheckboxIndicator>
                        <CheckboxCheckedIcon><CheckIcon strokeWidth={4} /></CheckboxCheckedIcon>
                      </CheckboxIndicator>
                    </CheckboxCardControl>
                  </CheckboxCard>
                ))}
              </div>
            </Fieldset>
          )}
        </div>
      )}
    </section>
  );
}
