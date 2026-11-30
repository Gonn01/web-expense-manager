import { Link } from 'react-router-dom';
import Icon from '@/components/Icon';
import { t } from '@/i18n';

export function EliminarCuentaCard({ onDeleteAccount, disabled }) {
    return (
        <div className="rounded-2xl border border-red-600/30 dark:border-red-400/30 p-4 bg-white/70 dark:bg-background-dark/70">
            <h2 className="text-base font-medium mb-1 text-slate-900 dark:text-white">
                {t('configuracion.deleteAccountTitle')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                {t('configuracion.deleteAccountHint')}{' '}
                <Link
                    to="/eliminar-cuenta"
                    className="font-medium text-emerald-700 hover:text-emerald-600 dark:text-primary dark:hover:text-primary/80 underline-offset-2 hover:underline"
                >
                    {t('configuracion.deleteAccountLearnMore')}
                </Link>
            </p>

            <button
                type="button"
                onClick={onDeleteAccount}
                disabled={disabled}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold border border-red-600/40 text-red-700 hover:bg-red-600/10 dark:border-red-400/40 dark:text-red-400 dark:hover:bg-red-400/10 transition disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
                <Icon name="person_remove" className="text-lg" />
                {t('configuracion.deleteAccountAction')}
            </button>
        </div>
    );
}
