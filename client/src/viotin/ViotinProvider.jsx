import { ViotinContext } from './context.js';
import { useViotinSessionState } from './useViotinSession.js';

export default function ViotinProvider({ children }) {
    const value = useViotinSessionState();
    return (
        <ViotinContext.Provider value={value}>
            {children}
        </ViotinContext.Provider>
    );
}
