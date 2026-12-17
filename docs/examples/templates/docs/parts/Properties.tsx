import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  CalendarContent,
  CalendarDays,
  CalendarDaysScroller,
  CalendarHeader,
  CalendarHeading,
  CalendarMonthLabel,
  CalendarMonths,
  CalendarNextButton,
  CalendarPrevButton,
  CalendarViewButton,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarYearLabel,
  CalendarYears,
  CalendarYearsScroller,
  Combobox,
  ComboboxIcon,
  ComboboxInput,
  ComboboxListbox,
  ComboboxTrigger,
  DateField,
  DateFieldCalendar,
  DateFieldInput,
  DateFieldTrigger,
  DayPickerCell,
  DayPickerScrollerContent,
  DayPickerScrollerLayout,
  Icon,
  Label,
  ListboxOption,
  MonthPickerCell,
  MonthPickerLayout,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Text,
  TextField,
  TextFieldInput,
  Token,
  TokenGroup,
  TokenList,
  TokenRemove,
  YearPickerCell,
  YearPickerScrollerContent,
  YearPickerScrollerLayout,
} from '@vega-ui/react';
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleDotIcon,
  ClockIcon,
  TagIcon,
  UserIcon,
  XIcon,
} from '@vega-ui/icons';
import { formatRelative, isoDate, statusLabels, type PageDoc, type PageStatus, type Person } from '../data';
import { PersonAvatar } from './common';
import type { Notify } from './types';

interface PropertiesProps {
  doc: PageDoc
  people: Person[]
  editedAt: number
  editedBy: string
  notify: Notify
  onChange: (update: (current: PageDoc) => Partial<PageDoc>) => void
}

const statuses: PageStatus[] = ['draft', 'review', 'published', 'archived'];

function Row({ icon, label, htmlFor, labelId, children }: { icon: ReactNode, label: string, htmlFor?: string, labelId?: string, children: ReactNode }) {
  return (
    <div className='docsProp'>
      <Label htmlFor={htmlFor} id={labelId} className='docsPropLabel'>
        <Icon size='sm' className='docsMuted'>{icon}</Icon>
        {label}
      </Label>
      <div className='docsPropValue'>{children}</div>
    </div>
  );
}

function OwnerField({ id, people, ownerId, onChange }: { id: string, people: Person[], ownerId: string | null, onChange: (ownerId: string | null) => void }) {
  const owner = people.find((person) => person.id === ownerId);
  const [text, setText] = useState(owner?.name ?? '');
  const needle = text === owner?.name ? '' : text.trim().toLowerCase();
  const matches = people.filter((person) => person.name.toLowerCase().includes(needle) || person.email.includes(needle));

  return (
    <Combobox size='sm' value={ownerId} onChangeValue={onChange} className='docsPropControl'>
      <TextField size='sm'>
        {owner && <span className='docsOwnerAvatar'><PersonAvatar person={owner} size='xs' /></span>}
        <ComboboxInput id={id} placeholder='No owner' value={text} onChange={(event) => setText(event.target.value)} />
        <ComboboxTrigger square aria-label='Show people'>
          <ComboboxIcon><ChevronDownIcon /></ComboboxIcon>
        </ComboboxTrigger>
      </TextField>
      <ComboboxListbox aria-label='People' className='docsPeopleList'>
        {matches.map((person) => (
          <ListboxOption key={person.id} value={person.id} label={person.name} className='docsPersonOption'>
            <PersonAvatar person={person} size='xs' />
            <span className='docsFindText'>
              <span className='docsEllipsis'>{person.name}</span>
              <Text textStyle='caption' className='docsMuted docsEllipsis'>{person.email}</Text>
            </span>
          </ListboxOption>
        ))}
      </ComboboxListbox>
    </Combobox>
  );
}

function DueField({ id, value, onChange }: { id: string, value: string, onChange: (value: string) => void }) {
  return (
    <DateField size='sm' format='MM/dd/yyyy' value={value} onChangeValue={onChange} className='docsPropControl'>
      <DateFieldInput id={id} placeholder='mm/dd/yyyy' />
      <Popover placement='bottom-end'>
        <PopoverTrigger asChild>
          <DateFieldTrigger square aria-label='Choose due date'><Icon><CalendarIcon /></Icon></DateFieldTrigger>
        </PopoverTrigger>
        <PopoverContent>
          <DateFieldCalendar aria-label='Choose due date'>
            <CalendarHeader>
              <CalendarPrevButton square aria-label='Previous month'><Icon className='docsDirectional'><ChevronLeftIcon /></Icon></CalendarPrevButton>
              <CalendarHeading>
                <CalendarViewButton view='month'><CalendarMonthLabel /></CalendarViewButton>
                <CalendarViewButton view='year'><CalendarYearLabel /></CalendarViewButton>
              </CalendarHeading>
              <CalendarNextButton square aria-label='Next month'><Icon className='docsDirectional'><ChevronRightIcon /></Icon></CalendarNextButton>
            </CalendarHeader>
            <CalendarContent>
              <CalendarDays>
                <CalendarWeekdays>
                  <CalendarWeekday />
                </CalendarWeekdays>
                <CalendarDaysScroller>
                  <DayPickerScrollerContent>
                    <DayPickerScrollerLayout>
                      <DayPickerCell />
                    </DayPickerScrollerLayout>
                  </DayPickerScrollerContent>
                </CalendarDaysScroller>
              </CalendarDays>
              <CalendarMonths>
                <MonthPickerLayout>
                  <MonthPickerCell />
                </MonthPickerLayout>
              </CalendarMonths>
              <CalendarYears>
                <CalendarYearsScroller>
                  <YearPickerScrollerContent>
                    <YearPickerScrollerLayout>
                      <YearPickerCell />
                    </YearPickerScrollerLayout>
                  </YearPickerScrollerContent>
                </CalendarYearsScroller>
              </CalendarYears>
            </CalendarContent>
          </DateFieldCalendar>
        </PopoverContent>
      </Popover>
    </DateField>
  );
}

interface TagsFieldProps {
  labelId: string
  tags: string[]
  onChange: (tags: string[]) => void
  onRemove: (tag: string) => void
}

function TagsField({ labelId, tags, onChange, onRemove }: TagsFieldProps) {
  const [draft, setDraft] = useState('');

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && draft === '' && tags.length > 0) {
      onRemove(tags[tags.length - 1]);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ',') return;
    event.preventDefault();
    const tag = draft.trim();
    setDraft('');
    if (tag === '' || tags.includes(tag)) return;
    onChange([...tags, tag]);
  };

  return (
    <div className='docsTags'>
      {tags.length > 0 && (
        <TokenGroup aria-labelledby={labelId} size='sm'>
          <TokenList>
            {tags.map((tag) => (
              <Token key={tag} value={tag}>
                <span className='docsEllipsis'>{tag}</span>
                <TokenRemove aria-label={`Remove ${tag}`} onClick={() => onRemove(tag)}>
                  <Icon><XIcon strokeWidth={2.5} /></Icon>
                </TokenRemove>
              </Token>
            ))}
          </TokenList>
        </TokenGroup>
      )}
      <TextField size='sm' className='docsTagInput'>
        <TextFieldInput
          aria-label='Add a tag'
          placeholder={tags.length === 0 ? 'Add a tag' : 'Add'}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </TextField>
    </div>
  );
}

export function Properties({ doc, people, editedAt, editedBy, notify, onChange }: PropertiesProps) {
  const id = useId();
  const editor = people.find((person) => person.id === editedBy);
  const overdue = doc.due !== '' && doc.due < isoDate(Date.now()) && doc.status !== 'published';

  const removeTag = (tag: string) => {
    const index = doc.tags.indexOf(tag);
    onChange((current) => ({ tags: current.tags.filter((item) => item !== tag) }));
    notify({
      text: `Removed the “${tag}” tag`,
      actionLabel: 'Undo',
      action: () => onChange((current) => {
        if (current.tags.includes(tag)) return {};

        return { tags: [...current.tags.slice(0, index), tag, ...current.tags.slice(index)] };
      }),
    });
  };

  return (
    <section className='docsProps' aria-label='Page properties'>
      <Row icon={<CircleDotIcon />} label='Status' htmlFor={`${id}-status`}>
        <Select size='sm' value={doc.status} onChangeValue={(status) => onChange(() => ({ status: status ?? 'draft' }))} className='docsPropControl'>
          <SelectCombobox id={`${id}-status`}>
            <span className='docsStatusDot' data-status={doc.status} aria-hidden='true' />
            <SelectValue />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            {statuses.map((status) => (
              <SelectOption key={status} value={status} label={statusLabels[status]} className='docsStatusOption'>
                <span className='docsStatusDot' data-status={status} aria-hidden='true' />
                {statusLabels[status]}
              </SelectOption>
            ))}
          </SelectListbox>
        </Select>
      </Row>
      <Row icon={<UserIcon />} label='Owner' htmlFor={`${id}-owner`}>
        <OwnerField id={`${id}-owner`} people={people} ownerId={doc.ownerId} onChange={(ownerId) => onChange(() => ({ ownerId }))} />
      </Row>
      <Row icon={<CalendarIcon />} label='Due' htmlFor={`${id}-due`}>
        <div className='docsDue'>
          <DueField id={`${id}-due`} value={doc.due} onChange={(due) => onChange(() => ({ due }))} />
          {overdue && (
            <span className='docsStatus'>
              <span className='docsStatusDot' data-status='overdue' aria-hidden='true' />
              <Text textStyle='body-sm'>Overdue</Text>
            </span>
          )}
        </div>
      </Row>
      <Row icon={<TagIcon />} label='Tags' labelId={`${id}-tags`}>
        <TagsField labelId={`${id}-tags`} tags={doc.tags} onChange={(tags) => onChange(() => ({ tags }))} onRemove={removeTag} />
      </Row>
      <Row icon={<ClockIcon />} label='Last edited'>
        <Text textStyle='body-sm' className='docsMuted docsPropText'>
          {formatRelative(editedAt)}
          {editor && ` by ${editor.name}`}
        </Text>
      </Row>
    </section>
  );
}
