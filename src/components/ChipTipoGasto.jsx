import { ExpenseType } from '@/utils/enums';
import { t } from '@/i18n';

const BADGE_CLASS = 'text-center text-xs font-semibold px-2 py-0.5 rounded-full';

export function ChipTipoGasto({ fijo, tipo, variable = false, column = false }) {
    const income = tipo === ExpenseType.INGRESO;
    const tipoColor = income
        ? 'bg-green-500/15 text-green-700 dark:text-green-400'
        : 'bg-red-500/15 text-red-700 dark:text-red-400';

    const tipoChip = (
        <span className={`${BADGE_CLASS} ${tipoColor}`}>
            {income ? t('common.income') : t('common.expense')}
        </span>
    );

    if (fijo) {
        return (
            <div className={`flex ${column ? 'flex-col' : 'items-center'} gap-1.5`}>
                <span
                    className={`${BADGE_CLASS} bg-yellow-400/20 text-yellow-700 dark:text-yellow-400`}
                >
                    {t('common.fixedExpense')}
                </span>
                {variable && (
                    <span
                        className={`${BADGE_CLASS} bg-amber-500/15 text-amber-700 dark:text-amber-300`}
                    >
                        {t('common.variableAmount')}
                    </span>
                )}
                {tipoChip}
            </div>
        );
    }

    return tipoChip;
}
