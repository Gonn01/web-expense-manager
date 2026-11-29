import { Link } from 'react-router-dom';
import Icon from '@/components/Icon';
import { t } from '@/i18n';

export function PrivacidadCard() {
    return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 p-4 bg-white/70 dark:bg-background-dark/70">
            <h2 className="text-base font-medium mb-1 text-slate-900 dark:text-white">
                {t('privacy.title')}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                {t('privacy.settingsSubtitle')}
            </p>

            <Link
                to="/privacidad"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-white/20 dark:text-white dark:hover:bg-white/10 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
                <Icon name="shield_person" className="text-lg" />
                {t('privacy.open')}
            </Link>
        </div>
    );
}
