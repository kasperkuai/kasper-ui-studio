export type IconSeriesId = 'moments' | 'navigation' | 'tokens' | 'workflow';

export type IconStyleMode = 'line' | 'duotone' | 'solid' | 'moment';

export type MotionType = 'pop' | 'tick' | 'bow' | 'slide' | 'roll' | 'wave' | 'draw';

export type LanguageMode = 'zh' | 'en';

export interface UIIconDefinition {
  id: string;
  indexNum?: string;
  name: string;
  nameZh: string;
  series: IconSeriesId;
  description: string;
  descriptionZh: string;
  /** Primary 24x24 stroke paths */
  paths: string[];
  /** Secondary filled shapes rendered at 16-28% opacity in Duotone/Solid mode */
  duotoneFills: string[];
  solidPaths?: string[];
  motionType: MotionType;
  motionSpec: string;
  motionSpecZh: string;
  keywords: string[];
  sourceInspiration: 'ui-moments' | 'ui-ux-pro-max' | 'hybrid';
  isCustom?: boolean;
}

export interface SeriesMeta {
  id: IconSeriesId | 'all';
  label: string;
  labelZh: string;
  subtitle: string;
  subtitleZh: string;
}

export interface KitExportConfig {
  owner: string;
  repoName: string;
  packageScope: string;
  license: 'MIT' | 'Apache-2.0';
  stylePreset: string;
  focusNote: string;
}
