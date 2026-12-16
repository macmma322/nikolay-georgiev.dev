import catalogue from '../../blueprint/catalogue/capabilities.json';
import type { Profile } from '@/data/blueprint-setup';
import type { L } from '@/i18n';

/**
 * The public capability catalogue, read from the mirrored Blueprint. Its
 * values are checked in the Blueprint repository (scripts/validate_blueprint.py),
 * so the cast below only gives them their types.
 */
export interface Capability {
  id: string;
  name: string;
  category: string;
  url: string | null;
  maintainer: string;
  license: string;
  licenseClass:
    | 'oss'
    | 'source-available'
    | 'proprietary-free'
    | 'commercial'
    | 'service'
    | 'standard'
    | 'mixed'
    | 'unlicensed'
    | 'private'
    | 'practice';
  version: string | null;
  providers: ('claude' | 'codex' | 'antigravity' | 'gemini')[];
  os: ('windows' | 'macos' | 'linux')[];
  profiles: Profile[];
  cost: 'free' | 'free-tier' | 'subscription' | 'usage';
  runs: 'local' | 'remote' | 'both';
  status:
    | 'production'
    | 'development'
    | 'installed'
    | 'on-demand'
    | 'admitted'
    | 'candidate'
    | 'reference'
    | 'rejected'
    | 'awaiting';
  activation: 'always' | 'on-demand' | 'web' | '3d' | 'game' | 'ci' | 'approval' | 'none';
  install: 'upstream' | 'blueprint' | 'builtin' | 'private' | 'none';
  verified: string;
  summary: L;
  limits: L;
  example?: string;
}

export const capabilities = catalogue.capabilities as Capability[];
export const catalogueDate = catalogue.asOf;

/** public: anyone can get it. private: mine, described only. open: my review is not finished. */
export const accessOf = (c: Pick<Capability, 'install' | 'status'>) =>
  c.install === 'private'
    ? 'private'
    : c.status === 'candidate' || c.status === 'awaiting'
      ? 'open'
      : 'public';
