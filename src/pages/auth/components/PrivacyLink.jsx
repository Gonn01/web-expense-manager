import { Link } from 'react-router-dom';
import { t } from '@/i18n';

export default function PrivacyLink() {
    return (
        <p className="mt-3 text-center text-xs">
            <Link
                to="/privacidad"
                className="text-slate-500 underline-offset-2 hover:underline hover:text-emerald-700 dark:text-gray-400 dark:hover:text-primary"
            >
                {t('privacy.link')}
            </Link>
        </p>
    );
}
