# Select: решение проблем

## Выбранное значение не отправляется с формой

### Симптом

Элемент рендерится и визуально обновляется, но выбранного значения нет в нативной отправке формы.

### Вероятная причина

В композиции отсутствует `SelectHiddenSelect`.

### Как проверить

- отправьте окружающую форму
- изучите получившийся `FormData`
- убедитесь, что ожидаемого имени поля или значения там нет

### Решение

Рендерите `SelectHiddenSelect` с `name` внутри корневого `Select`.

<!-- example: select/native-form-participation.tsx -->
```tsx
import {
  Button,
  Label,
  Select,
  SelectCombobox,
  SelectHiddenSelect,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Text,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { FormEvent, useId, useState } from 'react';

export default function NativeFormParticipation() {
  const planId = useId();
  const cycleId = useId();
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(`plan=${data.get('plan')}, cycle=${data.get('cycle')}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-8)', width: '100%', maxWidth: 320 }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={planId}>Plan</Label>
        <Select defaultValue='team'>
          <SelectHiddenSelect name='plan' />
          <SelectCombobox id={planId}>
            <SelectValue />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            <SelectOption value='starter'>Starter</SelectOption>
            <SelectOption value='team'>Team</SelectOption>
            <SelectOption value='enterprise'>Enterprise</SelectOption>
          </SelectListbox>
        </Select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
        <Label htmlFor={cycleId}>Billing cycle</Label>
        <Select defaultValue='yearly'>
          <SelectHiddenSelect name='cycle' />
          <SelectCombobox id={cycleId}>
            <SelectValue />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            <SelectOption value='monthly'>Monthly</SelectOption>
            <SelectOption value='yearly'>Yearly, 2 months free</SelectOption>
          </SelectListbox>
        </Select>
      </div>
      <Button type='submit' style={{ alignSelf: 'flex-end', marginBlockStart: 'var(--spacing-4)' }}>Continue to payment</Button>
      {submitted && (
        <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)' }}>
          Submitted: {submitted}
        </Text>
      )}
    </form>
  );
}
```
<!-- /example -->

## Select визуально работает, но в диалоге поведение клавиатуры кажется сломанным

### Симптом

Select открывается, но перемещение фокуса, закрытие или навигация с клавиатуры внутри оверлея ведут себя непоследовательно.

### Вероятная причина

Поведение в составе оверлея проверяли изолированно, но не перепроверили внутри `Dialog`, `Drawer` или `Sheet`.

### Как проверить

- отрендерите точную интеграцию внутри реального оверлея
- проверьте с клавиатуры открытие, закрытие, возврат фокуса и навигацию по вариантам

### Решение

- сохраняйте стандартную композицию `Select` нетронутой
- перепроверьте с реальным стеком оверлеев
- избегайте собственных структур триггера или вариантов, мешающих движению фокуса

## Плейсхолдер никогда не появляется

### Симптом

`placeholder` задан, но триггер всегда показывает какое-то другое содержимое.

### Вероятная причина

Начальное значение уже выбрано, или собственные дочерние элементы `SelectValue` всегда рендерят содержимое.

### Как проверить

- уберите `value` и `defaultValue`
- уберите собственные дочерние элементы из `SelectValue`
- проверьте, становится ли плейсхолдер видимым

### Решение

- используйте `placeholder` только когда выбранного значения нет
- убедитесь, что собственный рендер значения учитывает пустое состояние

## Значение пустое в HTML с сервера

### Симптом

Пока страница не гидратирована, триггер пустой или показывает плейсхолдер, хотя значение выбрано.

### Вероятная причина

Без `children` `SelectValue` копирует содержимое выбранного варианта на клиенте. Варианты рендерятся в списке после триггера, поэтому на сервере копировать нечего.

### Как проверить

- отключите JavaScript и перезагрузите страницу
- проверьте, показывает ли триггер выбранную подпись

### Исправление

Передайте подпись выбранного варианта детьми `SelectValue`: они рендерятся и на сервере.

## Очистка значения не обновляет интерфейс

### Симптом

Родитель логически очищает значение, но интерфейс всё ещё показывает старый выбор.

### Вероятная причина

Родитель ставит значение в `undefined`. Для `Select` `undefined` означает неконтролируемый режим, и компонент возвращается к собственному внутреннему состоянию, где хранится старый выбор; контролируемое пустое значение — `null`.

### Как проверить

- изучите текущий проп `value`
- убедитесь, что `onChangeValue` обновляет тот же источник истины

### Решение

Очищайте контролируемое значение через `null` и преобразуйте `undefined`, который может прийти в `onChangeValue`: `onChangeValue={(next) => setValue(next ?? null)}`.

<!-- example: select/controlled-value-with-clear-action.tsx -->
```tsx
import {
  Button,
  Label,
  Select,
  SelectCombobox,
  SelectIcon,
  SelectListbox,
  SelectOption,
  SelectValue,
  Text,
} from '@vega-ui/react';
import { ChevronDownIcon } from '@vega-ui/icons';
import { useId, useState } from 'react';

const priorities = [
  { value: 'low', label: 'Low', response: 'within 3 business days' },
  { value: 'normal', label: 'Normal', response: 'within 1 business day' },
  { value: 'urgent', label: 'Urgent', response: 'within 1 hour' },
];

export default function ControlledValueWithClearAction() {
  const id = useId();
  const [priority, setPriority] = useState<string | null>('normal');
  const current = priorities.find((item) => item.value === priority);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 340 }}>
      <Label htmlFor={id}>Priority</Label>
      <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
        <Select style={{ flex: 1 }} value={priority} onChangeValue={(next) => setPriority(next ?? null)}>
          <SelectCombobox id={id}>
            <SelectValue placeholder='Not set' />
            <SelectIcon><ChevronDownIcon /></SelectIcon>
          </SelectCombobox>
          <SelectListbox>
            {priorities.map((item) => (
              <SelectOption key={item.value} value={item.value}>
                {item.label}
              </SelectOption>
            ))}
          </SelectListbox>
        </Select>
        <Button
          variant='secondary'
          appearance='ghost'
          disabled={priority === null}
          onClick={() => setPriority(null)}
        >
          Clear
        </Button>
      </div>
      <Text textStyle='body-sm' style={{ color: 'var(--label-secondary)', marginBlockStart: 'var(--spacing-2)' }}>
        {current ? `First response ${current.response}.` : 'No priority: the ticket waits in the general queue.'}
      </Text>
    </div>
  );
}
```
<!-- /example -->

## Варианты рендерятся корректно, но выбор не меняется

### Симптом

Варианты видны и кликабельны, но выбранное значение не обновляется как ожидается.

### Вероятная причина

Значения `SelectOption` не соответствуют ожидаемой скалярной модели значений, или собственная композиция варианта сломала выбираемую строку.

### Как проверить

- убедитесь, что у каждого `SelectOption` значение типа `string` или `number`
- проверьте, остаётся ли вся строка варианта единицей выбора

### Решение

- оставляйте значения вариантов скалярными
- не разбивайте один вариант на несколько конкурирующих интерактивных элементов

## Только для чтения и отключённое состояние ведут себя не так, как ожидалось

### Симптом

Состояние элемента визуально выглядит правильно, но фокусируемость или взаимодействие не соответствуют ожиданиям продукта.

### Вероятная причина

`readOnly` и `disabled` восприняли как визуальные варианты, а не как варианты поведения.

### Как проверить

- проверьте фокусируемость и взаимодействие в обоих состояниях
- уточните, должен ли элемент по-прежнему получать фокус

### Решение

- используйте `disabled`, когда взаимодействие должно полностью прекратиться
- используйте `readOnly`, когда поле должно оставаться фокусируемым, но неизменяемым

## Значения-объекты вызывают проблемы с типами или поведением

### Симптом

При передаче целых объектов в качестве значений вариантов появляются ошибки типов, нестабильный выбор или несовпадающие значения.

### Вероятная причина

Публичный API рассчитан на значения `string` и `number`, а не на объекты.

### Как проверить

- изучите `value`, переданный в `Select`
- убедитесь, что `SelectOption value={...}` скалярный

### Решение

Храните в `Select` скалярный ключ, а полный объект получайте на уровне родителя.

## Select выглядит правильно, но композиция всё равно хрупкая

### Симптом

Компонент вроде бы работает, но небольшие изменения в настройке постоянно ломают поведение.

### Вероятная причина

Слишком много поведения перенесено в собственные обёртки вместо готовых частей.

### Как проверить

- сравните текущую композицию со стандартной из `index.md` и `anatomy.md`
- убирайте собственные обёртки постепенно

### Решение

- сначала вернитесь к стандартной композиции
- добавляйте собственные обёртки обратно только там, где встроенных частей недостаточно
- используйте `useSelectContext` только для продвинутых случаев

## Переключение `multiple` ломает select

### Симптом

После смены `multiple` у смонтированного select триггер или отправляемое значение выглядят неверно, или `onChangeValue` получает значение другой формы.

### Вероятная причина

Значение сохраняет форму старого режима: одно значение там, где select теперь ждёт массив, или наоборот.

### Как проверить

- выведите значение в консоль сразу после смены `multiple` и проверьте, массив ли это

### Решение

Пересоздавайте select при смене режима через `key={String(multiple)}` и преобразуйте значение сами: оберните одно значение в массив или возьмите один элемент массива.
