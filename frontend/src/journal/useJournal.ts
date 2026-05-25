import { useCallback, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { api } from '../api/client';
import type { WorkLogEntry } from '../api/types';

function todayStr() {
  return dayjs().format('YYYY-MM-DD');
}

export function useJournal() {
  const [entries, setEntries] = useState<WorkLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<string | undefined>(todayStr());
  const [dateFrom, setDateFrom] = useState<string | undefined>();
  const [dateTo, setDateTo] = useState<string | undefined>();
  const [sort, setSort] = useState<'asc' | 'desc'>('desc');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { sort };
      if (date) params.date = date;
      else {
        if (dateFrom) params.dateFrom = dateFrom;
        if (dateTo) params.dateTo = dateTo;
      }
      const { data } = await api.get<WorkLogEntry[]>('/work-log-entries', { params });
      setEntries(data);
    } finally {
      setLoading(false);
    }
  }, [date, dateFrom, dateTo, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  const clearDateFilter = () => {
    setDate(undefined);
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const resetToToday = () => {
    setDate(todayStr());
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  return {
    entries,
    loading,
    date,
    setDate,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    sort,
    setSort,
    load,
    clearDateFilter,
    resetToToday,
  };
}
