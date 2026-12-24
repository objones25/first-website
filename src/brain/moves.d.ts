import type { Brain, BrainName } from './brain.js'

export interface Moves { box: HTMLElement; moved: () => void; start(brain: Brain, draw: () => void): void; shown(): void }
export function makeMoves(box: HTMLElement, name: BrainName, atStart: () => boolean, reset: () => void): Moves
