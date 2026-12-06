import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '@/components/Icon.jsx';
import { getIntlLocale, t } from '@/i18n';
import BrandHeader from '@/components/BrandHeader.jsx';
import PrivacySection from '@/components/PrivacySection';

export default function PublicDocument({ namespace, sections, updatedAt, links = [] }) {
    const navigate = useNavigate();
    const location = useLocation();
    const cameFromApp = location.key !== 'default';

    const goBack = () => {
        if (cameFromApp) navigate(-1);
        else navigate('/login');
    };

    const updatedAtLabel = updatedAt.toLocaleDateString(getIntlLocale(), { dateStyle: 'long' });

    return (
        <div className="min-h-dvh w-full flex justify-center bg-background-light dark:bg-background-dark text-slate-900 dark:text-white px-4 py-8 sm:py-16 font-display">
            <article className="w-full max-w-2xl h-fit bg-white/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl p-4 sm:p-8 shadow backdrop-blur-sm">
                <button
                    type="button"
                    onClick={goBack}
                    className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-600 dark:text-primary dark:hover:text-primary/80"
                >
                    <Icon name="arrow_back" className="text-lg" />
                    {t('privacy.back')}
                </button>

                <BrandHeader
                    title={t(`${namespace}.title`)}
                    subtitle={t('privacy.updatedAt', { date: updatedAtLabel })}
                />

                <div className="flex flex-col gap-6 rounded-xl border border-slate-200 dark:border-gray-700/50 bg-white dark:bg-black/20 p-4 sm:p-8">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {t(`${namespace}.intro`)}
                    </p>
                    {sections.map((section) => (
                        <PrivacySection
                            key={section.id}
                            namespace={namespace}
                            id={section.id}
                            items={section.items}
                        />
                    ))}
                    {links.length > 0 && (
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                            {links.map((link) => (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    className="text-sm font-medium text-emerald-700 hover:text-emerald-600 dark:text-primary dark:hover:text-primary/80 underline-offset-2 hover:underline"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </article>
        </div>
    );
}
