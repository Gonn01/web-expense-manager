import LockReason from '@/components/modals/Expenses/components/LockReason.jsx';

export default function LockedField({ reason, children }) {
    if (!reason) return children;

    return (
        <div className="space-y-1.5">
            <fieldset disabled className="opacity-60 [&_*]:cursor-not-allowed">
                {children}
            </fieldset>
            <LockReason reason={reason} />
        </div>
    );
}
