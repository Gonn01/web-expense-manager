const TRANSPARENT = new Set(['transparent', 'rgba(0, 0, 0, 0)']);

function backgroundLayers(element) {
    const layers = [];
    for (let node = element; node; node = node.parentElement) {
        const color = getComputedStyle(node).backgroundColor;
        if (color && !TRANSPARENT.has(color)) layers.unshift(color);
    }
    return layers;
}

export function resolvedBackdrop(element) {
    if (!element || typeof OffscreenCanvas === 'undefined') return undefined;
    const context = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
    if (!context) return undefined;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, 1, 1);
    for (const color of backgroundLayers(element)) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
    }
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
}
