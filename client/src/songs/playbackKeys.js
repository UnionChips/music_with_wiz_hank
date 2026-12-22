const TEXT_INPUT_TYPES = new Set([
    '',
    'text',
    'search',
    'email',
    'password',
    'url',
    'tel',
    'number',
    'date',
    'datetime-local',
    'month',
    'time',
    'week',
]);

function elementOf(target) {
    if (!target || typeof target !== 'object') return null;
    if (target.nodeType === 1) return target;
    return target.parentElement || null;
}

export function isTextEntryTarget(target) {
    const element = elementOf(target);
    if (!element || !element.tagName) return false;
    if (element.isContentEditable) return true;
    const editableProp = element.contentEditable;
    if (editableProp && editableProp !== 'inherit' && editableProp !== 'false')
        return true;
    const editable = element.getAttribute?.('contenteditable');
    if (editable && editable !== 'false') return true;
    const tag = element.tagName;
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
        const type = String(
            element.getAttribute?.('type') || 'text',
        ).toLowerCase();
        return TEXT_INPUT_TYPES.has(type);
    }
    return false;
}

export function isSpacebarEvent(event) {
    if (!event) return false;
    return (
        event.code === 'Space' || event.key === ' ' || event.key === 'Spacebar'
    );
}

/**
 * Space toggles lesson playback, including when a button or range slider
 * is focused. It does not toggle while the player is typing.
 */
export function spacebarTogglesPlayback(event) {
    if (!isSpacebarEvent(event)) return false;
    if (event.repeat || event.isComposing) return false;
    if (event.altKey || event.ctrlKey || event.metaKey) return false;
    if (isTextEntryTarget(event.target)) return false;
    return true;
}

export function blurPlaybackControl(target) {
    const element = elementOf(target);
    if (!element || typeof element.blur !== 'function' || !element.tagName)
        return;
    const tag = element.tagName;
    const type =
        tag === 'INPUT'
            ? String(element.getAttribute?.('type') || '').toLowerCase()
            : '';
    if (
        tag === 'BUTTON' ||
        tag === 'A' ||
        type === 'range' ||
        type === 'checkbox' ||
        type === 'radio'
    ) {
        element.blur();
    }
}
