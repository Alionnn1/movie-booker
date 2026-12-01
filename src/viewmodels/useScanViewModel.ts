import { useCallback, useRef, useState } from 'react';
import { useCameraPermissions } from 'expo-camera';
import { checkTicket, parseTicketQr, TicketCheck } from '../services/ticketApi';

type ScanState = 'scanning' | 'checking' | 'result' | 'error';

export function useScanViewModel() {
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<ScanState>('scanning');
  const [result, setResult] = useState<TicketCheck | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const onScanned = useCallback(async (data: string) => {
    if (busy.current) return;
    busy.current = true;
    const ticket = parseTicketQr(data);
    if (!ticket) {
      setResult({ bookingId: '', valid: false, reason: 'This QR code is not a Movie Booker ticket.' });
      setState('result');
      return;
    }
    setState('checking');
    try {
      setResult(await checkTicket(ticket));
      setState('result');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not check the ticket.');
      setState('error');
    }
  }, []);

  const scanAgain = useCallback(() => {
    busy.current = false;
    setResult(null);
    setError(null);
    setState('scanning');
  }, []);

  return {
    hasPermission: permission?.granted ?? false,
    canAskAgain: permission?.canAskAgain ?? true,
    permissionLoaded: permission !== null,
    requestPermission,
    state,
    result,
    error,
    onScanned,
    scanAgain,
  };
}
