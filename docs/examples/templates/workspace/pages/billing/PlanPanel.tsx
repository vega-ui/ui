import { useId, useState } from 'react';
import {
  Badge,
  Button,
  Fieldset,
  FieldsetLegend,
  HelperText,
  Icon,
  Label,
  NumberField,
  NumberFieldDecrementButton,
  NumberFieldIncrementButton,
  NumberFieldInput,
  Radio,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  SegmentedControlItemInput,
  Skeleton,
  Text,
} from '@vega-ui/react';
import { MinusIcon, PlusIcon } from '@vega-ui/icons';
import { plans, YEARLY_DISCOUNT, type Billing, type Cycle, type Plan, type PlanId } from '../../data';
import { useWorkspace } from '../../lib/context';
import { formatDate, formatMoney, formatNumber, numberSeparators } from '../../lib/format';
import { Panel } from '../../parts/common';

const MAX_SEATS = 5000;

const monthlyPrice = (plan: Plan, cycle: Cycle) => (cycle === 'yearly' ? plan.price * (1 - YEARLY_DISCOUNT) : plan.price);

const totalOf = (plan: Plan, cycle: Cycle, seats: number) => {
  const perMonth = monthlyPrice(plan, cycle) * seats;
  return cycle === 'yearly' ? perMonth * 12 : perMonth;
};

interface PlanPanelProps {
  billing: Billing
  loading: boolean
  onSaved(billing: Billing): void
}

export function PlanPanel({ billing, loading, onSaved }: PlanPanelProps) {
  const { api, notify } = useWorkspace();
  const id = useId();
  const [cycle, setCycle] = useState<Cycle>(billing.cycle);
  const [planId, setPlanId] = useState<PlanId>(billing.plan);
  const [seats, setSeats] = useState(billing.seats);
  const [saving, setSaving] = useState(false);
  const plan = plans.find((item) => item.id === planId) ?? plans[0];
  const total = totalOf(plan, cycle, seats);
  const dirty = cycle !== billing.cycle || planId !== billing.plan || seats !== billing.seats;
  const tooFew = seats < billing.usedSeats;

  const save = async () => {
    setSaving(true);
    try {
      const next = await api.changePlan(planId, cycle, seats);
      onSaved(next);
      notify({ tone: 'success', title: 'Plan updated', description: `${plan.name}, ${formatNumber(seats)} seats, billed ${cycle}.` });
    } catch (error) {
      notify({ tone: 'error', title: 'Plan not changed', description: error instanceof Error ? error.message : undefined, action: { label: 'Try again', onAction: save } });
    }
    setSaving(false);
  };

  const reset = () => {
    setCycle(billing.cycle);
    setPlanId(billing.plan);
    setSeats(billing.seats);
  };

  return (
    <Panel
      title='Plan'
      description={loading ? 'Loading your plan…' : `Renews on ${formatDate(billing.renewsAt)}.`}
      busy={loading}
      actions={(
        <div className='workspaceActions'>
          <SegmentedControl size='sm' name={`${id}-cycle`} value={cycle} onChangeValue={setCycle} aria-label='Billing period' disabled={loading}>
            <SegmentedControlItem value='monthly'>
              <SegmentedControlItemInput />
              Monthly
            </SegmentedControlItem>
            <SegmentedControlItem value='yearly'>
              <SegmentedControlItemInput />
              Yearly
            </SegmentedControlItem>
            <SegmentedControlIndicator />
          </SegmentedControl>
          <Badge appearance='ghost' variant='neutral' className='workspaceBadgeSm'>Save 20%</Badge>
        </div>
      )}
    >
      <Fieldset disabled={loading}>
        <FieldsetLegend className='workspaceVisuallyHidden'>Plan</FieldsetLegend>
        <Skeleton asChild loading={loading}>
          <div className='workspacePlanGrid'>
            {plans.map((item) => (
              <label key={item.id} className='workspacePlanCard' htmlFor={`${id}-${item.id}`}>
                <span className='workspacePlanTop'>
                  <Text textStyle='label'>{item.name}</Text>
                  {item.id === billing.plan && <Badge appearance='ghost' variant='neutral' className='workspaceBadgeSm'>Current</Badge>}
                  <Radio
                    size='sm'
                    id={`${id}-${item.id}`}
                    name={`${id}-plan`}
                    value={item.id}
                    checked={planId === item.id}
                    onChange={() => setPlanId(item.id)}
                    aria-describedby={`${id}-${item.id}-price`}
                    className='workspacePlanRadio'
                  />
                </span>
                <span id={`${id}-${item.id}-price`} className='workspacePrice'>
                  <Text textStyle='title' className='workspaceNumeric'>{formatMoney(monthlyPrice(item, cycle))}</Text>
                  <Text textStyle='caption' className='workspaceMuted'>per seat / month</Text>
                </span>
                <Text textStyle='caption' className='workspaceMuted'>{item.description}</Text>
              </label>
            ))}
          </div>
        </Skeleton>
      </Fieldset>
      <div className='workspaceSeatRow'>
        <div className='workspaceField'>
          <Label size='sm' htmlFor={`${id}-seats`}>Seats</Label>
          <Skeleton asChild loading={loading}>
            <NumberField size='sm' min={1} max={MAX_SEATS} decimalSeparator={numberSeparators.decimal} groupSeparator={numberSeparators.group} value={seats} onChangeValue={setSeats} className='workspaceSeats'>
              <NumberFieldDecrementButton square aria-label='Remove a seat'><Icon><MinusIcon /></Icon></NumberFieldDecrementButton>
              <NumberFieldInput id={`${id}-seats`} aria-invalid={tooFew || undefined} aria-describedby={`${id}-seats-hint`} />
              <NumberFieldIncrementButton square aria-label='Add a seat'><Icon><PlusIcon /></Icon></NumberFieldIncrementButton>
            </NumberField>
          </Skeleton>
          <HelperText id={`${id}-seats-hint`} invalid={tooFew}>
            {tooFew
              ? `You have ${formatNumber(billing.usedSeats)} members. Remove members before dropping below that.`
              : `At least ${formatNumber(billing.usedSeats)}, one for each member.`}
          </HelperText>
        </div>
        <div className='workspaceTotal' aria-live='polite'>
          <Text textStyle='caption' className='workspaceMuted'>{cycle === 'yearly' ? 'Total per year' : 'Total per month'}</Text>
          <Skeleton loading={loading}>
            <Text textStyle='title-lg' className='workspaceNumeric workspaceBreak'>{formatMoney(total)}</Text>
          </Skeleton>
          <Text textStyle='caption' className='workspaceMuted workspaceNumeric workspaceBreak'>
            {formatNumber(seats)} × {formatMoney(monthlyPrice(plan, cycle))}{cycle === 'yearly' ? ' × 12 months' : ''}
          </Text>
        </div>
      </div>
      <div className='workspaceDialogFooter'>
        <Button size='sm' variant='secondary' appearance='ghost' disabled={!dirty || saving} onClick={reset}>Reset</Button>
        <Button size='sm' disabled={!dirty || saving || tooFew} onClick={save}>{saving ? 'Updating…' : 'Update plan'}</Button>
      </div>
    </Panel>
  );
}
