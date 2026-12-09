import { useContext } from 'react';
import { ViotinContext } from './context.js';

export function useViotin() {
    const value = useContext(ViotinContext);
    if (!value) {
        throw new Error('useViotin must be used inside ViotinProvider');
    }
    return value;
}
