import Icon from '@/components/Icon';
import Collapse from '@/components/Collapse';
import { useState } from 'react';

export default function EntityGroup({ group }) {
    const [open, setOpen] = useState(true);

    return (
        <div className="rounded-xl border border-zinc-200 dark:border-[#29382f] bg-white/60 dark:bg-white/[0.02]">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="cursor-pointer flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-xl transition-colors"
            >
                <Icon
                    name={group.isPerson ? 'person' : 'account_balance'}
                    className="text-base text-zinc-500 dark:text-zinc-400"
                />
                <span className="flex-1 truncate">{group.name}</span>
                <span className="text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                    {group.items.length}
                </span>
                <Icon
                    name="expand_more"
                    className={`text-xl text-zinc-500 dark:text-zinc-400 transition-transform duration-300 ease-snappy ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>
            <Collapse open={open}>
                <div className="flex flex-col gap-2 px-2 pb-2 sm:px-3 sm:pb-3">
                    {group.items.map((item) => (
                        <div key={item.key}>{item.element}</div>
                    ))}
                </div>
            </Collapse>
        </div>
    );
}
