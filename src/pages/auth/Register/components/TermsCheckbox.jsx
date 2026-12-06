import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

const LINK_CLASS =
    'font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-600 dark:text-primary dark:hover:text-primary/80';

export default function TermsCheckbox({ checked, onChange }) {
    return (
        <label className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-emerald-600 dark:accent-primary"
            />
            <span>
                <Trans
                    i18nKey="auth.acceptTerms"
                    components={{
                        terms: <Link to="/terminos" className={LINK_CLASS} />,
                        privacy: <Link to="/privacidad" className={LINK_CLASS} />,
                    }}
                />
            </span>
        </label>
    );
}
