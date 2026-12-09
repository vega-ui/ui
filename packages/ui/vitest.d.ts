import 'vitest/browser';

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateReducedMotion: (reducedMotion: 'reduce' | 'no-preference') => Promise<void>
    parkPointer: () => Promise<void>
    mouseClick: (selector: string) => Promise<void>
    mouseDrag: (selector: string, distance: number) => Promise<void>
  }
}
