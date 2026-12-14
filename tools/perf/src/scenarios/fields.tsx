import {
  Attachment,
  AttachmentThumbnail,
  Button,
  ColorArea,
  ColorAreaInput,
  ColorAreaThumb,
  ColorField,
  ColorFieldInput,
  ColorFieldTrigger,
  ColorPicker,
  ColorSlider,
  ColorSliderThumb,
  ColorSliderTrack,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  FileField,
  FileFieldClear,
  FileFieldInput,
  FileFieldTrigger,
  FileFieldValue,
  FileTarget,
  PhoneField,
  PhoneFieldInput,
  PinField,
  PinFieldInput,
  PinFieldSlot,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SliderThumb,
  SliderThumbInput,
  Text,
  TextField,
} from '@vega-ui/react'
import { Glyph } from '../glyph.tsx'
import { range, type Scenarios } from '../scenario.ts'

const COLOR = '#3b82f6'
const SWATCHES = [['#ff3b30', 'Red'], ['#ff9500', 'Orange'], ['#34c759', 'Green'], ['#007aff', 'Blue'], ['#af52de', 'Purple']]
const PIN_LENGTH = 4

const AreaParts = () => (
  <>
    <ColorAreaThumb />
    <ColorAreaInput axis='x' aria-label='Saturation' />
    <ColorAreaInput axis='y' aria-label='Brightness' />
  </>
)

const HueSlider = () => (
  <ColorSlider channel='hue'>
    <ColorSliderTrack />
    <SliderThumb>
      <SliderThumbInput aria-label='Hue' />
      <ColorSliderThumb />
    </SliderThumb>
  </ColorSlider>
)

export const scenarios: Scenarios = {
  phoneField: {
    vega: (count) => range(count).map((index) => (
      <PhoneField key={index} country='US'>
        <PhoneFieldInput aria-label={`Phone ${index}`} autoComplete='off' />
      </PhoneField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='tel' aria-label={`Phone ${index}`} autoComplete='off' />),
  },
  pinField: {
    vega: (count) => range(count).map((index) => (
      <PinField key={index} maxLength={PIN_LENGTH}>
        <PinFieldInput aria-label={`Code ${index}`} />
        {range(PIN_LENGTH).map((slot) => <PinFieldSlot key={slot} index={slot} />)}
      </PinField>
    )),
    native: (count) => range(count).map((index) => <input key={index} aria-label={`Code ${index}`} inputMode='numeric' autoComplete='one-time-code' maxLength={PIN_LENGTH} />),
  },
  colorField: {
    vega: (count) => range(count).map((index) => (
      <ColorField key={index} defaultValue={COLOR}>
        <Popover placement='bottom-start'>
          <PopoverTrigger asChild>
            <ColorFieldTrigger square aria-label='Choose color'><ColorSwatch size='xs' /></ColorFieldTrigger>
          </PopoverTrigger>
          <PopoverContent role='dialog' aria-label='Choose color'>
            <div style={{ display: 'grid', gap: 16, width: 224 }}>
              <ColorArea style={{ width: '100%' }}><AreaParts /></ColorArea>
              <HueSlider />
            </div>
          </PopoverContent>
        </Popover>
        <ColorFieldInput aria-label={`Color ${index}`} placeholder='#rrggbb' />
      </ColorField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='color' defaultValue={COLOR} aria-label={`Color ${index}`} />),
  },
  colorArea: {
    vega: (count) => range(count).map((index) => (
      <ColorArea key={index} defaultValue={COLOR} style={{ width: 240 }}><AreaParts /></ColorArea>
    )),
  },
  colorSlider: {
    vega: (count) => range(count).map((index) => (
      <ColorSlider key={index} channel='hue' defaultValue={COLOR} style={{ width: 240 }}>
        <ColorSliderTrack />
        <SliderThumb>
          <SliderThumbInput aria-label={`Hue ${index}`} />
          <ColorSliderThumb />
        </SliderThumb>
      </ColorSlider>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='range' min={0} max={360} defaultValue={217} aria-label={`Hue ${index}`} style={{ width: 240, display: 'block' }} />),
  },
  colorPicker: {
    vega: (count) => range(count).map((index) => (
      <ColorPicker key={index} defaultValue={COLOR}>
        <div style={{ display: 'grid', gap: 16, width: 240 }}>
          <ColorArea style={{ width: '100%' }}><AreaParts /></ColorArea>
          <HueSlider />
          <ColorSwatch />
          <ColorSwatchPicker name={`presets-${index}`} aria-label='Presets' size='sm'>
            {SWATCHES.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
          </ColorSwatchPicker>
        </div>
      </ColorPicker>
    )),
  },
  colorSwatch: {
    vega: (count) => range(count).map((index) => <ColorSwatch key={index} color={COLOR} />),
    native: (count) => range(count).map((index) => <span key={index} style={{ display: 'inline-block', width: 24, height: 24, borderRadius: '50%', background: COLOR }} />),
  },
  colorSwatchPicker: {
    vega: (count) => range(count).map((index) => (
      <ColorSwatchPicker key={index} name={`accent-${index}`} aria-label={`Accent ${index}`} defaultValue='#007aff'>
        {SWATCHES.map(([color, label]) => <ColorSwatchPickerItem key={color} value={color} aria-label={label} />)}
      </ColorSwatchPicker>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} role='radiogroup' aria-label={`Accent ${index}`}>
        {SWATCHES.map(([color, label]) => (
          <input key={color} type='radio' name={`accent-${index}`} value={color} defaultChecked={color === '#007aff'} aria-label={label} style={{ accentColor: color }} />
        ))}
      </div>
    )),
  },
  fileField: {
    vega: (count) => range(count).map((index) => (
      <FileField key={index} style={{ width: 320 }}>
        <TextField>
          <FileFieldTrigger variant='secondary' appearance='ghost'>
            <FileFieldInput name={`file-${index}`} />
            Choose file
          </FileFieldTrigger>
          <FileFieldValue placeholder='No file chosen' />
          <FileFieldClear square aria-label='Clear'><Glyph /></FileFieldClear>
        </TextField>
      </FileField>
    )),
    native: (count) => range(count).map((index) => <input key={index} type='file' name={`file-${index}`} />),
  },
  fileTarget: {
    vega: (count) => range(count).map((index) => (
      <FileTarget key={index} accept='image/*' multiple style={{ display: 'grid', justifyItems: 'center', width: 320, padding: 16 }}>
        <Text textStyle='body-sm'>Drop or paste files here</Text>
        <FileField accept='image/*' multiple>
          <FileFieldTrigger size='sm' variant='secondary' appearance='ghost'>
            <FileFieldInput />
            Browse
          </FileFieldTrigger>
        </FileField>
      </FileTarget>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} style={{ display: 'grid', justifyItems: 'center', width: 320, padding: 16 }}>
        <span>Drop or paste files here</span>
        <input type='file' accept='image/*' multiple />
      </div>
    )),
  },
  attachment: {
    vega: (count) => range(count).map((index) => (
      <Attachment key={index} style={{ width: 320 }}>
        <AttachmentThumbnail><Glyph /></AttachmentThumbnail>
        <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
          <Text textStyle='body-sm'>{`report-${index}.pdf`}</Text>
          <Text textStyle='caption'>24 kB</Text>
        </div>
        <Button size='sm' square variant='secondary' appearance='ghost' aria-label='Remove'><Glyph /></Button>
      </Attachment>
    )),
    native: (count) => range(count).map((index) => (
      <div key={index} style={{ display: 'flex', width: 320 }}>
        <span><Glyph /></span>
        <div style={{ display: 'grid', flex: 1, minWidth: 0 }}>
          <span>{`report-${index}.pdf`}</span>
          <span>24 kB</span>
        </div>
        <button type='button' aria-label='Remove'><Glyph /></button>
      </div>
    )),
  },
}
