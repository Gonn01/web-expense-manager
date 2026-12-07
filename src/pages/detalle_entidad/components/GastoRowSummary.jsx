import { ChipTipoGasto } from '@/components/ChipTipoGasto';
import { formatMoney } from '@/utils/format-money';
import { ExpenseStatus } from '@/utils/enums';

export default function GastoRowSummary({ gasto }) {
    return (
        <div className="flex items-center gap-3 min-w-0">
            <ChipTipoGasto
                fijo={gasto.fixed_expense}
                tipo={gasto.type}
                variable={gasto.variable_amount}
                column={true}
            />
            <div className="min-w-0">
                <p className="font-medium text-zinc-900 dark:text-white truncate">{gasto.name}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {formatMoney(gasto.amount, gasto.currency_type)} · {gasto.currency_type}
                    {gasto.status !== ExpenseStatus.ACTIVE ? ` · ${gasto.status}` : ''}
                </p>
            </div>
        </div>
    );
}
