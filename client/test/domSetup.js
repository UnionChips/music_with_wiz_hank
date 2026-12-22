import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true,
});

const { window } = dom;

function expose(name, value) {
    try {
        Object.defineProperty(globalThis, name, {
            value,
            configurable: true,
            writable: true,
        });
    } catch {
        try {
            globalThis[name] = value;
        } catch {
            // Node already provides this global.
        }
    }
}

expose('window', window);
expose('document', window.document);
expose('navigator', window.navigator);
expose('HTMLElement', window.HTMLElement);
expose('SVGElement', window.SVGElement);
expose('Element', window.Element);
expose('Node', window.Node);
expose('DocumentFragment', window.DocumentFragment);
expose('MutationObserver', window.MutationObserver);
expose('getComputedStyle', window.getComputedStyle.bind(window));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
window.requestAnimationFrame = () => 0;
window.cancelAnimationFrame = () => {};

const noop = () => {};
window.HTMLCanvasElement.prototype.getContext = () => ({
    canvas: {},
    clearRect: noop,
    fillRect: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    stroke: noop,
    fill: noop,
    arc: noop,
    ellipse: noop,
    closePath: noop,
    fillText: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    setTransform: noop,
    measureText: () => ({ width: 8 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
});

class FakeAudioContext {
    constructor() {
        this.state = 'running';
        this.currentTime = 0;
        this.destination = {};
    }

    createGain() {
        return {
            gain: {
                value: 0,
                setValueAtTime: noop,
                setTargetAtTime: noop,
                exponentialRampToValueAtTime: noop,
                linearRampToValueAtTime: noop,
            },
            connect: noop,
        };
    }

    createOscillator() {
        return {
            type: 'sawtooth',
            frequency: { setValueAtTime: noop },
            connect: noop,
            start: noop,
            stop: noop,
        };
    }

    createBiquadFilter() {
        return {
            type: 'lowpass',
            frequency: { setValueAtTime: noop },
            connect: noop,
        };
    }

    resume() {
        this.state = 'running';
        return Promise.resolve();
    }

    suspend() {
        this.state = 'suspended';
        return Promise.resolve();
    }
}

window.AudioContext = FakeAudioContext;
window.webkitAudioContext = FakeAudioContext;
globalThis.AudioContext = FakeAudioContext;
