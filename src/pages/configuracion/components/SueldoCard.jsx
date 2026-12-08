import { useState } from 'react';
import { Currency, CURRENCY_LABELS } from '@/utils/enums';
import InfoTooltip from '@/components/InfoTooltip';
import AmountInput from '@/components/AmountInput';
import Select from '@/components/Select';
import { t } from '@/i18n';
import { applySalaryRaise } from '../utils/apply-salary-raise';
import BusyContent from '@/components/BusyContent';

export function SueldoCard({
    sueldo,
    setSueldo,
    moneda,
    setMoneda,
    loading,
    onSave,
    canClear,
    onClear,
}) {
    const [aumento, setAumento] = useState('');

    const porcentaje = Number(aumento);
    const base = Number(sueldo);
    const canApplyAumento =
        aumento.trim() !== '' &&
        Number.isFinite(porcentaje) &&
        sueldo !== '' &&
        Number.isFinite(base);

    const handleAplicarAumento = () => {
        if (!canApplyAumento) return;

        setSueldo(String(applySalaryRaise(base, porcentaje)));
        setAumento('');
    };

    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4 bg-white/70 dark:bg-background-dark/70">
            <h2 className="text-base font-medium mb-3 text-slate-900 dark:text-white flex items-center gap-1.5">
                {t('configuracion.salary')}
                <InfoTooltip align="start" text={t('settings.salaryInfo')} />
            </h2>

            <form className="space-y-4 text-sm" onSubmit={(e) => e.preventDefault()}>
                <div className="flex flex-col gap-1">
                    <label className="text-slate-600 dark:text-slate-300" htmlFor="sueldo">
                        {t('configuracion.monthlySalary')}
                    </label>
                    <div className="flex gap-2">
                        <AmountInput
                            id="sueldo"
                            placeholder={t('configuracion.eG850000')}
                            className="flex-1 min-w-0 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-background-dark px-3 py-2 text-sm text-slate-900 dark:text-white"
                            value={sueldo}
                            onChange={setSueldo}
                        />
                        <Select
                            id="sueldo-moneda"
                            aria-label={t('configuracion.salaryCurrency')}
                            className="rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-background-dark px-3 py-2 text-sm text-slate-900 dark:text-white cursor-pointer"
                            value={moneda}
                            onChange={setMoneda}
                            options={Object.values(Currency).map((c) => ({
                                value: c,
                                label: CURRENCY_LABELS[c],
                            }))}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1 pt-3 border-t border-black/10 dark:border-white/10">
                    <label className="text-slate-600 dark:text-slate-300" htmlFor="aumento">
                        {t('configuracion.applyRaise')}
                    </label>
                    <div className="flex gap-2">
                        <input
                            id="aumento"
                            type="number"
                            step="0.01"
                            placeholder={t('configuracion.eG10')}
                            className="flex-1 min-w-0 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-background-dark px-3 py-2 text-sm text-slate-900 dark:text-white"
                            value={aumento}
                            onChange={(e) => setAumento(e.target.value)}
                        />
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium border border-primary text-primary hover:bg-primary/10 transition disabled:opacity-60 disabled:cursor-not-allowed"
                            onClick={handleAplicarAumento}
                            disabled={!canApplyAumento}
                        >
                            {t('configuracion.apply')}
                        </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t('configuracion.recalculatesTheMonthlySalaryPressSaveSalary')}
                    </p>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                    <button
                        type="button"
                        className="relative inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-bold bg-primary text-background-dark hover:bg-primary/90 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        onClick={onSave}
                        disabled={loading}
                    >
                        <BusyContent busy={loading}>{t('configuracion.saveSalary')}</BusyContent>
                    </button>
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium border border-red-500/60 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        onClick={onClear}
                        disabled={loading || !canClear}
                    >
                        {t('configuracion.clearSalary')}
                    </button>
                </div>
            </form>
        </div>
    );
}
