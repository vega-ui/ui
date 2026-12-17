import { useId, useState } from 'react';
import { Button, Card, Heading, Icon, Sheet, SheetClose, SheetContent, SheetHandle, SheetTrigger, Text } from '@vega-ui/react';
import { BadgeCheckIcon, CalendarX2Icon, ChevronLeftIcon, WalletIcon } from '@vega-ui/icons';
import { ANY_SPECIALIST, STUDIO_ZONE, addOns, findService, type Booking, type BookingRequest } from '../data';
import { formatMoney } from '../dates';
import { useRequest } from '../hooks/useRequest';
import { useApp } from '../parts/app';
import { CloseButton } from '../parts/CloseButton';
import { toSlotOptions } from '../parts/SlotPicker';
import { BookingSummary } from './BookingSummary';
import { BookStepper, type BookStep } from './BookStepper';
import { ConfirmationStep } from './ConfirmationStep';
import { DetailsStep, type Details } from './DetailsStep';
import { ServiceStep } from './ServiceStep';
import { SpecialistStep } from './SpecialistStep';
import { TimeStep } from './TimeStep';

export interface Draft {
  serviceId: string
  addOnIds: string[]
  specialistId: string
  date: string
  time: string
  timeZone: string
}

const emptyDraft: Draft = { serviceId: '', addOnIds: [], specialistId: '', date: '', time: '', timeZone: STUDIO_ZONE };

const emptyDetails: Details = { name: '', email: '', phone: '', country: 'US', notes: '', reminder: '', consent: false };

const order: BookStep[] = ['service', 'specialist', 'time', 'details'];

export function BookPage() {
  const { api, compact, root } = useApp();
  const formId = useId();
  const [step, setStep] = useState<BookStep>('service');
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const services = useRequest(api.getServices, 'services');
  const specialists = useRequest(
    () => (draft.serviceId === '' ? Promise.resolve([]) : api.getSpecialists(draft.serviceId)),
    `specialists:${draft.serviceId}`,
  );
  const slots = useRequest(
    () => (draft.date === '' ? Promise.resolve([]) : api.getSlots(draft.serviceId, draft.specialistId, draft.date)),
    `slots:${draft.serviceId}:${draft.specialistId}:${draft.date}`,
  );

  const service = findService(services.data ?? [], draft.serviceId);
  const specialist = (specialists.data ?? []).find((item) => item.id === draft.specialistId);
  const options = toSlotOptions(slots.data ?? [], draft.date, draft.timeZone);
  const firstFree = slots.status === 'ready' ? options.find((option) => option.free)?.value ?? '' : '';
  const time = compact && draft.time === '' ? firstFree : draft.time;
  const chosenAddOns = addOns.filter((addOn) => draft.addOnIds.includes(addOn.id));
  const total = (service?.price ?? 0) + chosenAddOns.reduce((sum, addOn) => sum + addOn.price, 0);
  const stepIndex = order.indexOf(step);

  const changeDraft = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });

  const chooseService = (serviceId: string) => {
    if (serviceId === draft.serviceId) return;
    setDraft({ ...draft, serviceId, specialistId: '', date: '', time: '' });
  };

  const chooseSpecialist = (specialistId: string) => {
    if (specialistId === draft.specialistId) return;
    setDraft({ ...draft, specialistId, date: '', time: '' });
  };

  const canContinue = () => {
    if (step === 'service') return service !== undefined;
    if (step === 'specialist') return draft.specialistId !== '';
    if (step === 'time') return draft.date !== '' && time !== '';
    return !submitting;
  };

  const goNext = () => {
    if (step === 'time') changeDraft({ time });
    setStep(order[stepIndex + 1]);
  };

  const goBack = () => setStep(order[stepIndex - 1]);

  const submit = async (request: Omit<BookingRequest, 'serviceId' | 'addOnIds' | 'specialistId' | 'date' | 'time'>) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const result = await api.book({ ...request, serviceId: draft.serviceId, addOnIds: draft.addOnIds, specialistId: draft.specialistId, date: draft.date, time: draft.time });
      setBooking(result);
    } catch (reason) {
      setSubmitError(reason instanceof Error ? reason.message : 'Something went wrong.');
    }
    setSubmitting(false);
  };

  const startOver = () => {
    setBooking(null);
    setDraft(emptyDraft);
    setDetails(emptyDetails);
    setStep('service');
  };

  if (booking !== null && service !== undefined) {
    return (
      <div className='appointmentsBook appointmentsBookDone'>
        <div className='appointmentsBookScroll'>
          <div className='appointmentsBookInner'>
            <ConfirmationStep
              booking={booking}
              service={service}
              timeZone={draft.timeZone}
              onChangeBooking={setBooking}
              onStartOver={startOver}
            />
          </div>
        </div>
      </div>
    );
  }

  const summary = (
    <BookingSummary
      service={service}
      addOns={chosenAddOns}
      specialist={specialist}
      anySpecialist={draft.specialistId === ANY_SPECIALIST}
      date={draft.date}
      time={step === 'time' ? time : draft.time}
      timeZone={draft.timeZone}
      total={total}
    />
  );

  return (
    <div className='appointmentsBook'>
      <div className='appointmentsBookMain'>
        <div className='appointmentsBookScroll'>
          <div className='appointmentsBookInner'>
            <BookStepper step={step} reached={stepIndex} onChangeStep={setStep} />
            {step === 'service' && (
              <ServiceStep
                request={services}
                serviceId={draft.serviceId}
                onChangeService={chooseService}
                addOnIds={draft.addOnIds}
                onChangeAddOns={(addOnIds) => changeDraft({ addOnIds })}
              />
            )}
            {step === 'specialist' && service !== undefined && (
              <SpecialistStep
                request={specialists}
                service={service}
                specialistId={draft.specialistId}
                onChangeSpecialist={chooseSpecialist}
                onChangeService={() => setStep('service')}
              />
            )}
            {step === 'time' && (
              <TimeStep
                specialists={specialists.data ?? []}
                specialistId={draft.specialistId}
                date={draft.date}
                onChangeDate={(date) => changeDraft({ date, time: '' })}
                timeZone={draft.timeZone}
                onChangeTimeZone={(timeZone) => changeDraft({ timeZone })}
                slots={slots}
                options={options}
                time={time}
                onChangeTime={(next) => changeDraft({ time: next })}
              />
            )}
            {step === 'details' && (
              <DetailsStep
                formId={formId}
                details={details}
                onChangeDetails={setDetails}
                date={draft.date}
                time={draft.time}
                error={submitError}
                onSubmit={submit}
              />
            )}
          </div>
        </div>
        <footer className='appointmentsBookFooter'>
          <div className='appointmentsFooterSummary'>
            <Sheet>
              <SheetTrigger asChild>
                <Button size='sm' variant='secondary' appearance='ghost' disabled={service === undefined}>Summary</Button>
              </SheetTrigger>
              <SheetContent container={root} aria-label='Booking summary' className='appointmentsSheet'>
                <SheetHandle aria-label='Resize sheet' />
                <div className='appointmentsDialogHeader'>
                  <Heading as='h2' textStyle='title'>Your booking</Heading>
                  <SheetClose asChild>
                    <CloseButton aria-label='Close' />
                  </SheetClose>
                </div>
                {summary}
              </SheetContent>
            </Sheet>
            <Text textStyle='label' className='appointmentsNumeric appointmentsTruncate'>{service === undefined ? 'No service yet' : formatMoney(total)}</Text>
          </div>
          {stepIndex > 0 && (
            <Button size='sm' variant='secondary' appearance='ghost' onClick={goBack} className='appointmentsBack'>
              <Icon size='xs' className='appointmentsDirectional'><ChevronLeftIcon /></Icon>
              Back
            </Button>
          )}
          {step !== 'details' && <Button size='sm' disabled={!canContinue()} onClick={goNext} className='appointmentsContinue'>Continue</Button>}
          {step === 'details' && <Button size='sm' type='submit' form={formId} disabled={!canContinue()} className='appointmentsContinue'>{submitting ? 'Booking…' : `Book · ${formatMoney(total)}`}</Button>}
        </footer>
      </div>
      <aside className='appointmentsBookAside' aria-label='Booking summary'>
        <Card appearance='transparent' size='sm' className='appointmentsCard appointmentsSummaryCard'>
          <Heading as='h2' textStyle='title-sm'>Your booking</Heading>
          {summary}
        </Card>
        <ul className='appointmentsPromises'>
          <li className='appointmentsInline appointmentsGapMedium'>
            <Icon size='xs' aria-hidden='true'><WalletIcon /></Icon>
            <Text textStyle='body-sm'>Pay after the session</Text>
          </li>
          <li className='appointmentsInline appointmentsGapMedium'>
            <Icon size='xs' aria-hidden='true'><CalendarX2Icon /></Icon>
            <Text textStyle='body-sm'>Free cancellation up to 24 hours before</Text>
          </li>
          <li className='appointmentsInline appointmentsGapMedium'>
            <Icon size='xs' aria-hidden='true'><BadgeCheckIcon /></Icon>
            <Text textStyle='body-sm'>Every specialist is reviewed by our team</Text>
          </li>
        </ul>
      </aside>
    </div>
  );
}
