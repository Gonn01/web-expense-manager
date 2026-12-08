import BusyContent from '@/components/BusyContent';

export default function SubmitButton({ loading, disabled = false, children }) {
    return (
        <button
            type="submit"
            disabled={loading || disabled}
            aria-busy={loading}
            className="btn-save relative flex w-full items-center justify-center rounded-lg bg-primary px-3 py-3 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
            <BusyContent busy={loading}>{children}</BusyContent>
        </button>
    );
}
