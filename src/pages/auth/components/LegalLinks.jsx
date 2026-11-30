import { Link } from 'react-router-dom';
import { t } from '@/i18n';

const LINK_CLASS =
    'text-slate-500 underline-offset-2 hover:underline hover:text-emerald-700 dark:text-gray-400 dark:hover:text-primary';

export default function LegalLinks() {
    return (
        <p className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-center text-xs">
            <Link to="/terminos" className={LINK_CLASS}>
                {t('terms.link')}
            </Link>
            <Link to="/privacidad" className={LINK_CLASS}>
                {t('privacy.link')}
            </Link>
        </p>
    );
}
