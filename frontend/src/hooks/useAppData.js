import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { fetchPendingBills, uploadLocalBills } from '../lib/orders';

export function useAppData(notify) {
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pendingBills, setPendingBills] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const reload = useCallback(async () => {
    try {
      // Orders saved only in this browser by older versions move to the database first
      const notUploaded = await uploadLocalBills();
      const [nextTransactions, nextCustomers, nextBills] = await Promise.all([
        apiRequest('/api/transactions'), apiRequest('/api/customers'), fetchPendingBills(),
      ]);
      setTransactions(nextTransactions);
      setCustomers(nextCustomers);
      setPendingBills(nextBills);
      setLoadError('');
      if (notUploaded > 0) {
        notify(`${notUploaded} old order(s) could not be moved to the database. They are still saved in this browser.`, 'error');
      }
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request finishes
    reload();
  }, [reload]);

  return { transactions, customers, pendingBills, isLoading, loadError, reload };
}
