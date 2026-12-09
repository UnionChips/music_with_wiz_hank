import { useViotin } from '../viotin/useViotin.js';

const buttonStyle = {
    padding: '10px 16px',
    border: 'none',
    borderRadius: '6px',
    fontWeight: 800,
    cursor: 'pointer',
    font: 'inherit',
};

export default function ConnectViotin() {
    const viotin = useViotin();
    const hearing = viotin.pitch?.valid
        ? `${viotin.pitch.note} ${viotin.pitch.cents > 0 ? '+' : ''}${viotin.pitch.cents}¢`
        : '';

    return (
        <div
            onClick={(event) => event.stopPropagation()}
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {viotin.support.ok ? (
                <button
                    type="button"
                    style={{
                        ...buttonStyle,
                        background: '#198754',
                        color: 'white',
                    }}
                    onClick={viotin.connectBluetooth}
                >
                    Connect Viotin
                </button>
            ) : (
                <p
                    role="status"
                    style={{
                        margin: 0,
                        maxWidth: '34rem',
                        color: '#f5e6b8',
                        textAlign: 'center',
                    }}
                >
                    {viotin.support.message}
                </p>
            )}
            <button
                type="button"
                style={{
                    ...buttonStyle,
                    background: '#eab308',
                    color: '#1c1408',
                }}
                onClick={viotin.startDemo}
            >
                Try demo mode
            </button>
            <button
                type="button"
                style={{
                    ...buttonStyle,
                    background: '#334155',
                    color: 'white',
                }}
                onClick={viotin.startMicrophone}
            >
                Use microphone
            </button>
            {viotin.connected && (
                <button
                    type="button"
                    style={{
                        ...buttonStyle,
                        background: '#7f1d1d',
                        color: 'white',
                    }}
                    onClick={viotin.disconnect}
                >
                    Disconnect
                </button>
            )}
            {viotin.connected && (
                <span style={{ color: '#f5e6b8', fontWeight: 700 }}>
                    {viotin.name}
                    {hearing ? ` · hearing ${hearing}` : ''}
                </span>
            )}
            {viotin.status && !viotin.error && (
                <span style={{ color: '#d6e4f0' }}>{viotin.status}</span>
            )}
            {viotin.error && (
                <span role="alert" style={{ color: '#fecaca' }}>
                    {viotin.error}
                </span>
            )}
        </div>
    );
}
