import Icon from '@/components/Icon';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { ACTION_BUTTON_CLASS, ACTION_BUTTON_SIZES } from '@/utils/action-button-styles';
import { t } from '@/i18n';

export default function CopyButton({
    getText,
    label = t('common.copy'),
    title = t('common.copyToClipboard'),
    size = 'md',
    onCopied,
}) {
    const s = ACTION_BUTTON_SIZES[size] ?? ACTION_BUTTON_SIZES.md;
    const { copied, copy } = useCopyToClipboard(getText, onCopied);

    return (
        <button
            type="button"
            onClick={copy}
            title={title}
            className={`${ACTION_BUTTON_CLASS} ${s.button}`}
        >
            <Icon name={copied ? 'check' : 'content_copy'} className={s.icon} />
            {copied ? t('common.copied') : label}
        </button>
    );
}
