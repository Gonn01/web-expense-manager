export const DEFAULT_CATEGORY_COLOR = '#52b788';

export const CATEGORY_BADGE_CLASS =
    'px-2 py-0.5 rounded-full text-xs font-semibold bg-[color-mix(in_srgb,var(--cat)_18%,transparent)] text-[color-mix(in_srgb,var(--cat)_60%,black)] dark:text-(--cat)';

export function categoryBadgeStyle(color) {
    return { '--cat': color ?? DEFAULT_CATEGORY_COLOR };
}
