import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/Icon';
import { useDismiss } from '@/hooks/use-dismiss';
import { t } from '@/i18n';
import { resolvedBackdrop } from '../utils/resolved-backdrop';

const SIZES = {
    sm: { height: 'h-8', text: 'text-xs', icon: 'text-sm', padding: 'px-2.5', gap: 2 },
    md: { height: 'h-10', text: 'text-sm', icon: 'text-xl', padding: 'px-3', gap: 3 },
};
const TINT_CLASS =
    'flex items-center gap-1.5 border border-primary/45 font-bold leading-none tracking-wide bg-primary/20 text-primary transition-colors';
const ITEM_STAGGER_MS = 40;

function menuPosition(anchor, gap) {
    const rect = anchor.getBoundingClientRect();
    return {
        top: rect.bottom + gap,
        right: window.innerWidth - rect.right,
        minWidth: rect.width,
    };
}

export default function SplitButton({
    children,
    onClick,
    disabled = false,
    title,
    dimmed = false,
    items = [],
    size = 'sm',
    menuLabel = t('common.moreActions'),
}) {
    const s = SIZES[size] ?? SIZES.sm;
    const [position, setPosition] = useState(null);
    const [backdrop, setBackdrop] = useState();
    const containerRef = useRef(null);
    const menuRef = useRef(null);
    const refs = useMemo(() => [containerRef, menuRef], []);
    const open = position != null;
    const close = useCallback(() => setPosition(null), []);
    useDismiss(open, refs, close);

    useEffect(() => {
        if (!open) return;
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [open, close]);

    const toggle = () => {
        if (open) return close();
        setBackdrop(resolvedBackdrop(containerRef.current?.parentElement));
        setPosition(menuPosition(containerRef.current, s.gap));
    };

    const visibleItems = items.filter(Boolean);
    const hasMenu = visibleItems.length > 0;
    const segment = `relative ${TINT_CLASS} ${s.height} ${s.text} cursor-pointer hover:bg-primary/30 disabled:cursor-wait`;

    return (
        <div ref={containerRef} className="relative flex shrink-0">
            <button
                type="button"
                onClick={onClick}
                disabled={disabled}
                title={title}
                className={`${segment} ${s.padding} ${hasMenu ? 'rounded-l-lg border-r-0' : 'rounded-lg'} ${
                    dimmed ? 'opacity-50' : ''
                }`}
            >
                {children}
            </button>
            {hasMenu && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={menuLabel}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    title={menuLabel}
                    className={`${segment} rounded-r-lg px-1 ${open ? 'bg-primary/30' : ''}`}
                >
                    <Icon
                        name="expand_more"
                        className={`${s.icon} transition-transform duration-200 ease-snappy ${
                            open ? 'rotate-180' : ''
                        }`}
                    />
                </button>
            )}

            {open &&
                createPortal(
                    <div
                        ref={menuRef}
                        role="menu"
                        style={position}
                        className="fixed z-50 flex flex-col items-stretch"
                        aria-label={menuLabel}
                    >
                        {visibleItems.map((item, index) => (
                            <div
                                key={item.key ?? item.label}
                                title={item.hint}
                                style={{
                                    animationDelay: `${index * ITEM_STAGGER_MS}ms`,
                                    marginTop: index === 0 ? 0 : s.gap,
                                    backgroundColor: backdrop,
                                }}
                                className="animate-split-action-in rounded-lg bg-white dark:bg-background-dark"
                            >
                                <button
                                    type="button"
                                    role="menuitem"
                                    disabled={item.disabled}
                                    onClick={() => {
                                        close();
                                        item.onClick();
                                    }}
                                    className={`${TINT_CLASS} ${s.height} ${s.text} ${s.padding} w-full whitespace-nowrap rounded-lg ${
                                        item.disabled
                                            ? 'cursor-not-allowed opacity-50'
                                            : 'cursor-pointer hover:bg-primary/30'
                                    }`}
                                >
                                    <Icon name={item.icon} className={s.icon} />
                                    {item.label}
                                </button>
                            </div>
                        ))}
                    </div>,
                    document.body,
                )}
        </div>
    );
}
