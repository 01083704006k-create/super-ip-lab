import { SEMANTIC_STEPS, type SemanticRamp } from './types';

type ColorTuple<T extends readonly unknown[]> = { [Index in keyof T]: string };

export function semanticRamp(colors: ColorTuple<typeof SEMANTIC_STEPS>): SemanticRamp {
  return Object.fromEntries(SEMANTIC_STEPS.map((step, index) => [step, colors[index]])) as SemanticRamp;
}
