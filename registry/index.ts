import generatedRegistry from './registry.json';
import { validateRegistry, type Registry } from './schema';

const data: unknown = generatedRegistry;
validateRegistry(data);
export const registry: Registry = { ...data, fx: data.fx ?? [], assets: data.assets ?? [] };
export type { Registry, StyleMeta, TemplateMeta, ComponentMeta, FxMeta, AssetMeta, VideoFormat } from './schema';
