import { useCallback, useEffect, useRef, useState } from 'react';

// Loads data when the page opens and again whenever a value in deps changes.
//   const { data, loading, error, reload } = useFetch(() => companyApi.list(), []);
export default function useFetch(request, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const latest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    latest.current += 1;
    const current = latest.current;
    setState((old) => ({ ...old, loading: true, error: null }));
    try {
      const data = await request();
      // Ignore a slow answer if a newer request has started since
      if (current === latest.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (current === latest.current) setState({ data: null, loading: false, error: error.message });
    }
  }, deps);

  useEffect(() => {
    load();
    return () => {
      latest.current += 1;
    };
  }, [load]);

  return { ...state, reload: load };
}
