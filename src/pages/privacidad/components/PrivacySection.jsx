import { t } from '@/i18n';

export default function PrivacySection({ id, items }) {
    const headingId = `privacy-${id}`;

    return (
        <section aria-labelledby={headingId} className="flex flex-col gap-2">
            <h2 id={headingId} className="text-lg font-semibold text-slate-900 dark:text-white">
                {t(`privacy.sections.${id}.title`)}
            </h2>
            <ul className="list-disc flex flex-col gap-1.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 marker:text-emerald-600 dark:marker:text-primary">
                {items.map((item) => (
                    <li key={item}>{t(`privacy.sections.${id}.items.${item}`)}</li>
                ))}
            </ul>
        </section>
    );
}
