export default function BusyContent({
    busy,
    children,
    className = '',
    spinnerClassName = 'w-4 h-4',
}) {
    return (
        <>
            <span className={`${className} ${busy ? 'invisible' : ''}`}>{children}</span>
            {busy && (
                <span className="absolute inset-0 flex items-center justify-center">
                    <span
                        className={`${spinnerClassName} border-2 border-current/30 border-t-current rounded-full animate-spin`}
                    />
                </span>
            )}
        </>
    );
}
