import Icon from '@/components/Icon';

export default function LockReason({ reason }) {
    if (!reason) return null;
    return (
        <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-[#9eb7a8]">
            <Icon name="lock" className="text-sm shrink-0" />
            <span>{reason}</span>
        </p>
    );
}
