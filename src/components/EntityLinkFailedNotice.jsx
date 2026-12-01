import Icon from '@/components/Icon';
import { t } from '@/i18n';

export default function EntityLinkFailedNotice({
    message,
    busy = false,
    onUseAnotherEmail,
    onCreateWithoutLinking,
}) {
    return (
        <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 p-3"
        >
            <p className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200">
                <Icon name="link_off" className="text-base shrink-0 mt-0.5" />
                <span className="min-w-0 break-words">{message}</span>
            </p>
            <div className="flex flex-wrap justify-end gap-2">
                <button
                    type="button"
                    disabled={busy}
                    onClick={onUseAnotherEmail}
                    className="text-sm px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#29382f] text-slate-900 dark:text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {t('entity.useAnotherEmail')}
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={onCreateWithoutLinking}
                    className="text-sm px-3 py-1.5 rounded-lg bg-primary text-black cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {t('entity.createWithoutLinking')}
                </button>
            </div>
        </div>
    );
}
