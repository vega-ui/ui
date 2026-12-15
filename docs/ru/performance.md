# Производительность

Vega UI рендерит нативные элементы и переводит активную опцию списка, не рендеря опции заново, поэтому форма или страница настроек с несколькими сотнями контролов не требует настройки. Стоимость растёт вместе с данными: список из тысяч опций или таблица из тысяч строк. Сколько из этого рендерить, решает приложение, и на этой странице цифры для такого решения.

Цифры измерены в Chromium на ноутбуке и с процессором, замедленным в 6 раз, что близко к телефону среднего класса. Кадр при 60 Гц — 16 мс; работа дольше заметна как пауза.

## Длинные списки опций

`Listbox`, `Select` и `Combobox` рендерят каждую опцию. Стрелки, поиск по первым буквам, `Ctrl+A` и скрытый нативный `<select>` работают с отрендеренными опциями, и компоненты их не виртуализируют. Монтирование списка стоит:

| Опций | `Listbox`, ноутбук | `Listbox`, в 6 раз медленнее | Попап `Select`, ноутбук | Попап `Select`, в 6 раз медленнее |
| --- | --- | --- | --- | --- |
| 1 000 | 15 мс | 43 мс | 10 мс | 35 мс |
| 10 000 | 169 мс | 997 мс | 147 мс | 867 мс |

Тысяча опций — короткая пауза на телефоне. Десять тысяч — секунда, и их всё равно никто не пролистывает. Для длинного списка используйте `Combobox` и рендерьте только первые совпадения с запросом.

## Фильтрация Combobox

Опции `Combobox` фильтрует приложение, поэтому каждое нажатие клавиши рендерит список заново. С тысячей совпадений это 30 мс на медленном телефоне, дольше кадра, и буквы отстают от пальцев. Плавный ввод сохраняют две вещи:

- рендерить ограниченное число совпадений и сообщать в статусе, сколько их всего
- фильтровать по `useDeferredValue(query)` вместо `query`: React сразу обновляет поле и рендерит список после него, отбрасывая рендеры, которые устарели из-за нового нажатия

<!-- example: combobox/deferred-filter.tsx -->
```tsx
import { Combobox, ComboboxInput, ComboboxListbox, HelperText, Label, ListboxOption, TextField } from '@vega-ui/react';
import { useDeferredValue, useId, useState } from 'react';

const timeZones = Intl.supportedValuesOf('timeZone');
const LIMIT = 50;

export default function DeferredFilter() {
  const id = useId();
  const statusId = `${id}-status`;
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const normalized = deferredQuery.trim().toLowerCase().replaceAll(' ', '_');
  const matches = timeZones.filter((timeZone) => timeZone.toLowerCase().includes(normalized));
  const shown = matches.slice(0, LIMIT);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', width: '100%', maxWidth: 280 }}>
      <Label htmlFor={id}>Time zone</Label>
      <Combobox>
        <TextField>
          <ComboboxInput
            id={id}
            placeholder='Search time zones'
            aria-describedby={statusId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </TextField>
        <ComboboxListbox aria-label='Time zones'>
          {shown.map((timeZone) => (
            <ListboxOption key={timeZone} value={timeZone} label={timeZone.replaceAll('_', ' ')}>
              {timeZone.replaceAll('_', ' ')}
            </ListboxOption>
          ))}
        </ComboboxListbox>
      </Combobox>
      <HelperText id={statusId} role='status'>
        {matches.length > LIMIT ? `Showing ${LIMIT} of ${matches.length}. Keep typing to narrow the list.` : `${matches.length} of ${timeZones.length} time zones match.`}
      </HelperText>
    </div>
  );
}
```
<!-- /example -->

Поле хранит текст, который ввёл пользователь, поэтому остаётся срочным обновлением; отложенный запрос читает только список.

## Таблицы

`Table` рендерит обычную `<table>`: 21 мс на 1 000 строк на ноутбуке и 102 мс при замедлении в 6 раз, близко к той же разметке без библиотеки (19 и 82 мс). Стоимость строки — то, что лежит в её ячейках. `Checkbox` стоит 22 мс на 1 000 на ноутбуке и 101 мс при замедлении в 6 раз, а закрытый `Menu` в каждой строке, самая дорогая часть строки, — 74 и 415 мс.

Делите длинные таблицы на страницы с [Pagination](./components/pagination/index.md). 100 строк с `Checkbox` и `Menu` в каждой занимают около 12 мс на ноутбуке, меньше кадра, и около 60 мс при замедлении в 6 раз — короткая пауза при смене страницы.

## Размер бандла

Пакет состоит из ES-модулей и отмечает побочные эффекты только у CSS, поэтому сборщик оставляет лишь те компоненты, которые приложение импортирует из `@vega-ui/react`. По отдельности `Button` весит около 1 КБ JavaScript в gzip, поле даты — около 26 КБ вместе с логикой дат и локалей, а `PhoneField` — около 58 КБ, большая часть которых — метаданные телефонных номеров `libphonenumber-js`; компоненты, используемые вместе, делят общий код. Загружайте страницу с `PhoneField` лениво, через `React.lazy` или разделение по маршрутам, если на большинстве страниц его нет.

CSS всех компонентов — 18 КБ в gzip. Чтобы загрузить только стили компонентов, которые есть на странице, импортируйте их файлы вместо `style.css`, как описано в разделе [Стили по компонентам](./getting-started.md#стили-по-компонентам).
