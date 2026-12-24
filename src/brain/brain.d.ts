// Types for the brain-map skill's brain.js and moves.js, which are plain JavaScript.
export interface BrainLabel { area?: number | string; topic?: number | string; idea?: string; text: string; href: string }
export type BrainName = (l: { area?: number | string; topic?: number | string; idea?: string }) => { text: string; href: string }
export interface Brain {
  labels(list: BrainLabel[]): void
  look(at: { area?: number; topic?: number; close?: boolean } | null): void
  focus(id: string, others?: string[]): unknown
  light(ids: string[]): void
}
export function makeBrain(
  canvas: HTMLCanvasElement, board: HTMLElement,
  nodes: { id: string; area: number; topic: number }[], links: { src: string; dst: string }[],
  options: { pick: (id: string | null) => void; hover: () => void; name: BrainName; moved: () => void; controls: HTMLElement },
): Brain
