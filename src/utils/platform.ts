const isApple = /Mac|iPhone|iPad/.test(navigator.platform);

export const shortcutLabel = isApple ? '⌘ K' : 'Ctrl K';
