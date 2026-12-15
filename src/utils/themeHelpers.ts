import { SkillCategory } from '../types';

export interface CategoryStyle {
  bgVar: string;
  borderVar: string;
  textVar: string;
}

export const CATEGORY_THEME_MAP: Record<SkillCategory, CategoryStyle> = {
  Programming: {
    bgVar: 'var(--tone-blue-bg)',
    borderVar: 'var(--tone-blue-border)',
    textVar: 'var(--tone-blue-text)',
  },
  Design: {
    bgVar: 'var(--tone-pink-bg)',
    borderVar: 'var(--tone-pink-border)',
    textVar: 'var(--tone-pink-text)',
  },
  Languages: {
    bgVar: 'var(--tone-lavender-bg)',
    borderVar: 'var(--tone-lavender-border)',
    textVar: 'var(--tone-lavender-text)',
  },
  Music: {
    bgVar: 'var(--tone-peach-bg)',
    borderVar: 'var(--tone-peach-border)',
    textVar: 'var(--tone-peach-text)',
  },
  Academics: {
    bgVar: 'var(--tone-mint-bg)',
    borderVar: 'var(--tone-mint-border)',
    textVar: 'var(--tone-mint-text)',
  },
  Communication: {
    bgVar: 'var(--tone-pink-bg)',
    borderVar: 'var(--tone-pink-border)',
    textVar: 'var(--tone-pink-text)',
  },
  Business: {
    bgVar: 'var(--tone-peach-bg)',
    borderVar: 'var(--tone-peach-border)',
    textVar: 'var(--tone-peach-text)',
  },
  Productivity: {
    bgVar: 'var(--tone-blue-bg)',
    borderVar: 'var(--tone-blue-border)',
    textVar: 'var(--tone-blue-text)',
  },
};
