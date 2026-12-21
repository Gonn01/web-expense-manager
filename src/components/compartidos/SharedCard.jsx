import Icon from '@/components/Icon';
import { ChipTipoGasto } from '@/components/ChipTipoGasto';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';

const KINDS = {
    gasto: {
        icon: 'receipt_long',
        label: () => t('compartidos.expense'),
        text: 'text-primary',
        bg: 'bg-primary/15',
    },
    pago: {
        icon: 'payments',
        label: () => t('common.payment'),
        text: 'text-blue-600 dark:text-blue-400',
        bg: 'bg-blue-500/15',
    },
    reversion: {
        icon: 'undo',
        label: () => t('common.reversal'),
        text: 'text-purple-600 dark:text-purple-400',
        bg: 'bg-purple-500/15',
    },
    edicion: {
        icon: 'edit_note',
        label: () => t('common.edit'),
        text: 'text-amber-600 dark:text-amber-400',
        bg: 'bg-amber-500/15',
    },
    baja: {
        icon: 'delete',
        label: () => t('compartidos.deletion'),
        text: 'text-red-600 dark:text-red-400',
        bg: 'bg-red-500/15',
    },
};

const formatDate = (value) =>
    new Date(value).toLocaleDateString(getIntlLocale(), {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

export default function SharedCard({
    kind,
    expenseType,
    title,
    subtitle,
    status,
    date,
    children,
    actions,
}) {
    const config = KINDS[kind] ?? KINDS.gasto;

    return (
        <article className="flex flex-col gap-2.5 rounded-lg border border-primary/20 bg-[#eef6f1] px-3 py-2.5 dark:border-[#2f4537] dark:bg-[#1a2c21]">
            <div className="flex items-start gap-3">
                <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${config.bg} ${config.text}`}
                >
                    <Icon name={config.icon} className="text-xl" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                            {title}
                        </p>
                        {status}
                    </div>
                    {subtitle && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 dark:text-zinc-500">
                        <span className={`font-semibold ${config.text}`}>{config.label()}</span>
                        {expenseType && <ChipTipoGasto tipo={expenseType} />}
                        {date && <span>· {formatDate(date)}</span>}
                    </div>
                </div>
            </div>
            {children}
            {actions && <div className="flex flex-wrap justify-end gap-1.5">{actions}</div>}
        </article>
    );
}
