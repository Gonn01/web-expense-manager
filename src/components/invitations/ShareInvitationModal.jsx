import InvitationDialogFrame from './InvitationDialogFrame';
import Icon from '@/components/Icon';
import { useInvitationStore } from '@/store/use-invitation-store';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { whatsAppShareUrl } from '@/utils/entity-invitation';
import { t } from '@/i18n';

export default function ShareInvitationModal() {
    const share = useInvitationStore((s) => s.share);
    if (!share) return null;
    return <ShareInvitationContent email={share.email} url={share.url} />;
}

function ShareInvitationContent({ email, url }) {
    const closeShare = useInvitationStore((s) => s.closeShare);
    const { copied, copy } = useCopyToClipboard(
        () => url,
        () => useSnackbarStore.getState().show(t('invitation.linkCopied'), 'success', 'link'),
    );

    return (
        <InvitationDialogFrame
            icon="share"
            title={t('invitation.shareTitle')}
            description={t('invitation.shareDescription', { email })}
            onClose={closeShare}
        >
            <p className="mb-4 break-all rounded-lg bg-slate-100 dark:bg-white/5 px-3 py-2 text-xs text-slate-600 dark:text-[#9eb7a8]">
                {url}
            </p>
            <div className="flex flex-col gap-2">
                <a
                    href={whatsAppShareUrl(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-autofocus
                    className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary/80 text-background-dark text-sm font-bold transition-colors"
                >
                    <Icon name="chat" className="text-lg" />
                    {t('invitation.whatsApp')}
                </a>
                <button
                    type="button"
                    onClick={copy}
                    className="cursor-pointer flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-[#29382f] text-sm font-bold text-slate-700 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    <Icon name={copied ? 'check' : 'content_copy'} className="text-lg" />
                    {copied ? t('common.copied') : t('invitation.copyLink')}
                </button>
                <button
                    type="button"
                    onClick={closeShare}
                    className="cursor-pointer h-10 px-4 rounded-lg text-sm font-bold text-slate-500 dark:text-[#9eb7a8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    {t('dialog.understood')}
                </button>
            </div>
        </InvitationDialogFrame>
    );
}
