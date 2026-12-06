import Icon from '@/components/Icon';
import { t } from '@/i18n';

export default function PendingHalf({
    tone,
    background,
    titleColor,
    icon,
    title,
    hint,
    onViewMore,
}) {
    return (
        <div
            className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border-l-4 ${tone.border} ${background} px-3 py-2.5`}
        >
            <span
                className={`shrink-0 flex items-center justify-center size-8 rounded-full ${tone.badge}`}
            >
                <Icon name={icon} className="text-lg" />
            </span>
            <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold break-words ${titleColor}`}>{title}</p>
                {hint && <p className="text-xs text-slate-600 dark:text-slate-400">{hint}</p>}
            </div>
            <button
                type="button"
                onClick={onViewMore}
                className="cursor-pointer shrink-0 ml-auto text-sm font-bold text-primary hover:underline"
            >
                {t('dashboard.viewMore')}
            </button>
        </div>
    );
}
