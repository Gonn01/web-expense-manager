export const EMPTY_PAGED_LIST = Object.freeze({
    items: Object.freeze([]),
    next: null,
    meta: null,
});

export function appendPage(items, page = []) {
    const seen = new Set(items.map((item) => String(item.id)));
    return [...items, ...page.filter((item) => !seen.has(String(item.id)))];
}
