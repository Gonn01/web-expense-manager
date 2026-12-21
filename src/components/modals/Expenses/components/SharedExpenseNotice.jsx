import Icon from '@/components/Icon';

export default function SharedExpenseNotice({ icon, text }) {
    return (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
            <Icon name={icon} className="text-base shrink-0 mt-px" />
            <span className="min-w-0 break-words">{text}</span>
        </div>
    );
}
