import Icon from '@/components/Icon';
import { groupByEntity } from '../utils/group-by-entity';
import { t } from '@/i18n';
import EntityGroup from './EntityGroup';

export default function SubSection({ title, icon, items }) {
    const groups = groupByEntity(items);

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-200">
                <Icon name={icon} className="text-base" />
                {title}
                <span className="text-xs font-bold rounded-full min-w-5 h-5 flex items-center justify-center px-1 bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                    {items.length}
                </span>
            </div>

            {items.length === 0 ? (
                <p className="text-sm text-zinc-400 dark:text-zinc-600 pl-6">
                    {t('compartidos.nothingHere')}
                </p>
            ) : (
                <div className="flex flex-col gap-2">
                    {groups.map((group) => (
                        <EntityGroup key={group.key} group={group} />
                    ))}
                </div>
            )}
        </div>
    );
}
