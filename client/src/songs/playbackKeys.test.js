import test from 'node:test';
import assert from 'node:assert/strict';
import { isTextEntryTarget, spacebarTogglesPlayback } from './playbackKeys.js';

function element(tag, attrs = {}) {
    return {
        nodeType: 1,
        tagName: tag,
        isContentEditable:
            attrs.isContentEditable === true ||
            attrs.contenteditable === 'true',
        getAttribute: (name) =>
            Object.prototype.hasOwnProperty.call(attrs, name)
                ? attrs[name]
                : null,
    };
}

function space(target, extra = {}) {
    return {
        key: ' ',
        code: 'Space',
        target,
        ...extra,
    };
}

test('spacebar toggles playback from a blank page, a button, or a range slider', () => {
    assert.equal(spacebarTogglesPlayback(space(null)), true);
    assert.equal(spacebarTogglesPlayback(space(element('BUTTON'))), true);
    assert.equal(
        spacebarTogglesPlayback(space(element('INPUT', { type: 'range' }))),
        true,
    );
    assert.equal(spacebarTogglesPlayback(space(element('DIV'))), true);
});

test('spacebar does not toggle while typing', () => {
    assert.equal(isTextEntryTarget(element('TEXTAREA')), true);
    assert.equal(isTextEntryTarget(element('INPUT', { type: 'text' })), true);
    assert.equal(isTextEntryTarget(element('INPUT', { type: 'search' })), true);
    assert.equal(
        isTextEntryTarget(element('DIV', { isContentEditable: true })),
        true,
    );
    assert.equal(spacebarTogglesPlayback(space(element('TEXTAREA'))), false);
    assert.equal(
        spacebarTogglesPlayback(space(element('INPUT', { type: 'text' }))),
        false,
    );
    assert.equal(
        spacebarTogglesPlayback(
            space(
                element('DIV', {
                    contenteditable: 'true',
                }),
            ),
        ),
        false,
    );
    assert.equal(
        spacebarTogglesPlayback(
            space(
                element('DIV', {
                    contenteditable: 'true',
                }),
            ),
        ),
        false,
    );
});

test('modified or repeated space does not toggle playback', () => {
    assert.equal(
        spacebarTogglesPlayback(space(null, { ctrlKey: true })),
        false,
    );
    assert.equal(
        spacebarTogglesPlayback(space(null, { metaKey: true })),
        false,
    );
    assert.equal(spacebarTogglesPlayback(space(null, { altKey: true })), false);
    assert.equal(spacebarTogglesPlayback(space(null, { repeat: true })), false);
    assert.equal(
        spacebarTogglesPlayback({ key: 'Enter', code: 'Enter' }),
        false,
    );
});
