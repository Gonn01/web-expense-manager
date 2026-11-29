import { PAYMENT_COMMENT_MAX_LENGTH } from '@/utils/payment-comment';
import { t } from '@/i18n';

export default function PaymentCommentField({ value, onChange, disabled = false }) {
    return (
        <label className="mt-3 block text-left text-sm text-slate-600 dark:text-slate-300">
            {t('payment.commentLabel')}
            <textarea
                value={value}
                disabled={disabled}
                maxLength={PAYMENT_COMMENT_MAX_LENGTH}
                rows={2}
                placeholder={t('payment.commentPlaceholder')}
                onChange={(e) => onChange(e.target.value)}
                className="mt-1 w-full resize-none rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <span className="block text-right text-xs text-slate-500 dark:text-slate-400">
                {value.length}/{PAYMENT_COMMENT_MAX_LENGTH}
            </span>
        </label>
    );
}
