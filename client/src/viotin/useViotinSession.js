import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    bluetoothErrorMessage,
    connectBluetooth,
    describeBluetoothSupport,
} from './bluetooth.js';
import { previewLed } from './fingerboard.js';
import { startMicrophone } from './microphone.js';
import { startMock } from './mockDevice.js';
import { encodeLedCommand } from './protocol.js';
import { commandForMode, lessonCommand } from './reading.js';

export function useViotinSessionState() {
    const [source, setSource] = useState('none');
    const [pitch, setPitch] = useState(null);
    const [info, setInfo] = useState(null);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const [mode, setModeState] = useState('off');
    const [target, setTarget] = useState(null);
    const [demo, setDemo] = useState({ note: 'A4', cents: 12, wander: false });
    const [name, setName] = useState('');
    const support = useMemo(() => describeBluetoothSupport(), []);
    const linkRef = useRef(null);
    const modeRef = useRef('off');
    const targetRef = useRef(null);
    const demoRef = useRef(demo);
    const lastCommand = useRef('');

    const dropLink = useCallback(() => {
        linkRef.current?.disconnect();
        linkRef.current = null;
    }, []);

    useEffect(() => () => dropLink(), [dropLink]);

    const onPitch = useCallback((frame) => {
        setPitch(frame);
    }, []);

    const writeCurrent = useCallback(async (nextMode, nextTarget) => {
        const link = linkRef.current;
        if (!link) return;
        const command = commandForMode(nextMode, nextTarget);
        const key = JSON.stringify(command);
        if (lastCommand.current === key) return;
        lastCommand.current = key;
        try {
            await link.writeLed(encodeLedCommand(command));
        } catch (err) {
            setError(err?.message || 'Could not send the LED command.');
        }
    }, []);

    const attach = useCallback(
        (link) => {
            dropLink();
            lastCommand.current = '';
            linkRef.current = link;
            setSource(link.kind);
            setInfo(link.info || null);
            setName(link.name || '');
            setError('');
            setPitch(null);
        },
        [dropLink],
    );

    const setMode = useCallback(
        (next) => {
            modeRef.current = next;
            setModeState(next);
            return writeCurrent(next, targetRef.current);
        },
        [writeCurrent],
    );

    const setLessonTarget = useCallback(
        (next) => {
            let normalized = null;
            if (next?.pitch) {
                const command = lessonCommand(next.pitch, next.studioString);
                normalized = command
                    ? {
                          pitch: next.pitch,
                          studioString: next.studioString,
                          midi: command.midi,
                          stringIndex: command.stringIndex,
                          semitone: command.semitone,
                      }
                    : { pitch: next.pitch, studioString: next.studioString };
            }
            targetRef.current = normalized;
            setTarget(normalized);
            if (modeRef.current === 'lesson')
                return writeCurrent('lesson', normalized);
            return Promise.resolve();
        },
        [writeCurrent],
    );

    const connect = useCallback(async () => {
        setStatus("Looking for Hank's Viotin...");
        setError('');
        try {
            const link = await connectBluetooth({ onPitch });
            attach(link);
            modeRef.current = 'tune';
            setModeState('tune');
            setStatus(`Connected to ${link.name}.`);
            await writeCurrent('tune', targetRef.current);
        } catch (err) {
            setStatus('');
            setError(bluetoothErrorMessage(err));
        }
    }, [attach, onPitch, writeCurrent]);

    const startDemo = useCallback(() => {
        const link = startMock({
            onPitch,
            note: demoRef.current.note,
            cents: demoRef.current.cents,
        });
        attach(link);
        const nextMode = modeRef.current === 'lesson' ? 'lesson' : 'tune';
        modeRef.current = nextMode;
        setModeState(nextMode);
        setDemo(link.getDemo());
        setStatus("Demo mode is pretending to be Hank's Viotin.");
        link.emit();
        return writeCurrent(nextMode, targetRef.current);
    }, [attach, onPitch, writeCurrent]);

    const listen = useCallback(async () => {
        setStatus('Listening to the microphone...');
        setError('');
        try {
            const link = await startMicrophone({ onPitch });
            attach(link);
            const nextMode = modeRef.current === 'lesson' ? 'lesson' : 'tune';
            modeRef.current = nextMode;
            setModeState(nextMode);
            setStatus('Using the microphone. A real Viotin will be steadier.');
            await writeCurrent(nextMode, targetRef.current);
        } catch (err) {
            setStatus('');
            setError(
                err?.name === 'NotAllowedError'
                    ? 'The microphone stayed off. You can use demo mode instead.'
                    : err?.message || 'The microphone could not start.',
            );
        }
    }, [attach, onPitch, writeCurrent]);

    const disconnect = useCallback(() => {
        dropLink();
        lastCommand.current = '';
        setSource('none');
        setPitch(null);
        setInfo(null);
        setName('');
        modeRef.current = 'off';
        setModeState('off');
        setStatus('');
    }, [dropLink]);

    const setDemoNote = useCallback((note) => {
        demoRef.current = { ...demoRef.current, note, wander: false };
        setDemo(demoRef.current);
        linkRef.current?.setNote?.(note);
    }, []);

    const setDemoCents = useCallback((cents) => {
        demoRef.current = { ...demoRef.current, cents, wander: false };
        setDemo(demoRef.current);
        linkRef.current?.setCents?.(cents);
    }, []);

    const setDemoWander = useCallback((wander) => {
        demoRef.current = { ...demoRef.current, wander: Boolean(wander) };
        setDemo(demoRef.current);
        linkRef.current?.setWander?.(wander);
    }, []);

    const preview = useMemo(() => {
        const ledTarget = target
            ? {
                  midi: target.midi,
                  stringIndex: target.stringIndex,
                  semitone: target.semitone,
                  note: target.pitch,
              }
            : null;
        return previewLed(mode, pitch, ledTarget);
    }, [mode, pitch, target]);

    return useMemo(
        () => ({
            source,
            connected: source !== 'none',
            support,
            pitch,
            info,
            error,
            status,
            mode,
            target,
            preview,
            demo,
            name,
            connectBluetooth: connect,
            startDemo,
            startMicrophone: listen,
            disconnect,
            setMode,
            setLessonTarget,
            setDemoNote,
            setDemoCents,
            setDemoWander,
        }),
        [
            source,
            support,
            pitch,
            info,
            error,
            status,
            mode,
            target,
            preview,
            demo,
            name,
            connect,
            startDemo,
            listen,
            disconnect,
            setMode,
            setLessonTarget,
            setDemoNote,
            setDemoCents,
            setDemoWander,
        ],
    );
}
