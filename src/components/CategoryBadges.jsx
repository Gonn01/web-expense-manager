import { CATEGORY_BADGE_CLASS, categoryBadgeStyle } from '@/utils/category-badge';

export default function CategoryBadges({ categories = [] }) {
    if (!categories.length) return null;

    return (
        <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
                <span
                    key={cat.id}
                    className={CATEGORY_BADGE_CLASS}
                    style={categoryBadgeStyle(cat.color)}
                >
                    {cat.name}
                </span>
            ))}
        </div>
    );
}
