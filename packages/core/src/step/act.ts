import { InputSpec, Payload } from '../input'
import { runAnimateHeight, runAnimateScroll, runAwaitAnimations, runAwaitAnimationsAt, runCancelTimer, runClaimPointer, runClick, runClickPart, runCloseDialog, runCommit, runEmit, runFlushStyles, runFocus, runFocusBefore, runFocusInside, runFocusPart, runHidePopover, runMeasure, runPauseTimer, runRequestClose, runRestoreFocus, runResumeTimer, runReveal, runScrollTo, runScrub, runScrubWithScroll, runSelectValues, runSend, runSendAt, runSendUp, runSetFiles, runSetText, runShowModal, runShowPopover, runStopScrub, runTimer, runUnwatchKeys, runWatchKeys } from '../dom/run'
import type { Action, FocusActionOptions, FocusInsideAt, MeasureRequest, Scrub, ScrollScrub } from './actions'

export const focus = <Key>(key: Key, options?: FocusActionOptions): Action<Key, never> => (options ? { type: 'focus', key, options, run: runFocus } : { type: 'focus', key, run: runFocus })

export const focusInside = <Key>(key: Key, at: FocusInsideAt): Action<Key, never> => ({ type: 'focusInside', key, at, run: runFocusInside })

export const focusPart = <PartName extends string>(part: PartName, options?: FocusActionOptions): Action<never, PartName> => (options ? { type: 'focusPart', part, options, run: runFocusPart } : { type: 'focusPart', part, run: runFocusPart })

export const focusBefore = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'focusBefore', part, run: runFocusBefore })

export const restoreFocus = (): Action<never, never> => ({ type: 'restoreFocus', run: runRestoreFocus })

export const reveal = <Key>(key: Key): Action<Key, never> => ({ type: 'reveal', key, run: runReveal })

export const click = <Key>(key: Key): Action<Key, never> => ({ type: 'click', key, run: runClick })

export const clickPart = <PartName extends string, Key = never>(part: PartName, key?: Key): Action<Key, PartName> => (key === undefined ? { type: 'clickPart', part, run: runClickPart } : { type: 'clickPart', part, key, run: runClickPart })

export const timer = (name: string, ms: number): Action<never, never> => ({ type: 'timer', name, ms, run: runTimer })

export const cancelTimer = (name: string): Action<never, never> => ({ type: 'cancelTimer', name, run: runCancelTimer })

export const pauseTimer = (name: string): Action<never, never> => ({ type: 'pauseTimer', name, run: runPauseTimer })

export const resumeTimer = (name: string): Action<never, never> => ({ type: 'resumeTimer', name, run: runResumeTimer })

export const showPopover = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'showPopover', part, run: runShowPopover })

export const hidePopover = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'hidePopover', part, run: runHidePopover })

export const send = <PartName extends string>(part: PartName, input: InputSpec, payload: Payload = {}): Action<never, PartName> => ({ type: 'send', part, input, payload, run: runSend })

export const sendAt = <Key>(key: Key, input: InputSpec, payload: Payload = {}): Action<Key, never> => ({ type: 'sendAt', key, input, payload, run: runSendAt })

export const sendUp = <PartName extends string>(part: PartName, input: InputSpec, payload: Payload = {}): Action<never, PartName> => ({ type: 'sendUp', part, input, payload, run: runSendUp })

export const measure = <Key, PartName extends string = never>(request: MeasureRequest<Key, PartName>): Action<Key, PartName> => ({ type: 'measure', request, run: runMeasure })

export const awaitAnimations = <PartName extends string, Key = never>(part: PartName, key?: Key): Action<Key, PartName> => (key === undefined ? { type: 'awaitAnimations', part, run: runAwaitAnimations } : { type: 'awaitAnimations', part, key, run: runAwaitAnimations })

export const awaitAnimationsAt = <Key>(key: Key): Action<Key, never> => ({ type: 'awaitAnimationsAt', key, run: runAwaitAnimationsAt })

export const showModal = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'showModal', part, run: runShowModal })

export const closeDialog = <PartName extends string>(part: PartName, returnValue?: string): Action<never, PartName> => (returnValue === undefined ? { type: 'closeDialog', part, run: runCloseDialog } : { type: 'closeDialog', part, returnValue, run: runCloseDialog })

export const requestClose = <PartName extends string>(part: PartName, { light = false }: { readonly light?: boolean } = {}): Action<never, PartName> => ({ type: 'requestClose', part, light, run: runRequestClose })

export const watchKeys = (): Action<never, never> => ({ type: 'watchKeys', run: runWatchKeys })

export const claimPointer = (): Action<never, never> => ({ type: 'claimPointer', run: runClaimPointer })

export const scrub = <PartName extends string>(part: PartName, scrub: Scrub): Action<never, PartName> => ({ type: 'scrub', part, scrub, run: runScrub })

export const stopScrub = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'stopScrub', part, run: runStopScrub })

export const scrubWithScroll = <PartName extends string>(part: PartName, scrub: ScrollScrub): Action<never, PartName> => ({ type: 'scrubWithScroll', part, scrub, run: runScrubWithScroll })

export const flushStyles = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'flushStyles', part, run: runFlushStyles })

export const animateHeight = <PartName extends string, Key = never>(part: PartName, open: boolean, key?: Key): Action<Key, PartName> => (key === undefined ? { type: 'animateHeight', part, open, run: runAnimateHeight } : { type: 'animateHeight', part, open, key, run: runAnimateHeight })

export const unwatchKeys = (): Action<never, never> => ({ type: 'unwatchKeys', run: runUnwatchKeys })

export const scrollTo = <PartName extends string>(part: PartName, to: ScrollToOptions): Action<never, PartName> => ({ type: 'scrollTo', part, to, run: runScrollTo })

export const animateScroll = <PartName extends string>(part: PartName, to: ScrollToOptions): Action<never, PartName> => ({ type: 'animateScroll', part, to, run: runAnimateScroll })

export const setText = <PartName extends string>(part: PartName, value: string, selection?: readonly [number, number]): Action<never, PartName> => ({ type: 'setText', part, value, selection, run: runSetText })

export const commitText = <PartName extends string>(part: PartName, value: string): Action<never, PartName> => ({ type: 'setText', part, value, commit: true, run: runSetText })

export const editText = <PartName extends string>(part: PartName, value: string, inputType: string, selection?: readonly [number, number]): Action<never, PartName> => ({ type: 'setText', part, value, selection, inputType, run: runSetText })

export const commit = <PartName extends string>(part: PartName): Action<never, PartName> => ({ type: 'commit', part, run: runCommit })

export const setFiles = <PartName extends string>(part: PartName, files: readonly File[]): Action<never, PartName> => ({ type: 'setFiles', part, files, run: runSetFiles })

export const selectValues = <PartName extends string>(part: PartName, values: readonly string[]): Action<never, PartName> => ({ type: 'selectValues', part, values, run: runSelectValues })

export const restoreValues = <PartName extends string>(part: PartName, values: readonly string[]): Action<never, PartName> => ({ type: 'selectValues', part, values, quiet: true, run: runSelectValues })

export const emit = (name: string, value: unknown): Action<never, never> => ({ type: 'emit', name, value, run: runEmit })
