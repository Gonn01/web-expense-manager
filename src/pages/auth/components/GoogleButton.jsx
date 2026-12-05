import { t } from '@/i18n';

export default function GoogleButton({ loading, available = true, disabled = false, onClick }) {
    return (
        <>
            <button
                type="button"
                onClick={onClick}
                disabled={!available || disabled}
                className="flex w-full justify-center items-center gap-2.5 rounded-lg border border-[#747775] dark:border-[#8E918F] bg-white dark:bg-[#131314] px-3 py-2.5 font-['Roboto',sans-serif] text-sm font-medium text-[#1F1F1F] dark:text-[#E3E3E3] disabled:cursor-not-allowed disabled:opacity-40"
            >
                <img src="/google_g.svg" alt="" width={20} height={20} className="size-5" />
                {loading ? t('auth.connecting') : t('auth.continueWithGoogle')}
            </button>
            {!available && (
                <p className="mt-2 text-center text-xs text-slate-500 dark:text-gray-400">
                    {t('auth.googleSignInUnavailable')}
                </p>
            )}
        </>
    );
}
