import { render, screen } from '@testing-library/react';
import { App as AntApp } from 'antd';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { JournalPage } from '../../src/journal/JournalPage';

vi.mock('../../src/journal/useJournal', () => ({
  useJournal: () => ({
    entries: [
      {
        id: 'e1',
        performedOn: '2026-05-25',
        workType: { id: 'wt1', name: 'Штукатурные работы' },
        volume: 20,
        unit: 'м²',
        executorName: 'Петров Пётр Петрович',
        canMutate: true,
      },
    ],
    loading: false,
    date: '2026-05-25',
    setDate: vi.fn(),
    dateFrom: undefined,
    setDateFrom: vi.fn(),
    dateTo: undefined,
    setDateTo: vi.fn(),
    sort: 'desc' as const,
    setSort: vi.fn(),
    load: vi.fn(),
    clearDateFilter: vi.fn(),
    resetToToday: vi.fn(),
  }),
}));

vi.mock('../../src/journal/EntryForm', () => ({
  EntryForm: () => null,
}));

vi.mock('../../src/api/client', () => ({
  api: { delete: vi.fn() },
}));

function renderJournal() {
  return render(
    <AntApp>
      <MemoryRouter>
        <JournalPage />
      </MemoryRouter>
    </AntApp>,
  );
}

describe('JournalPage', () => {
  it('renders work type name in table, not UUID', () => {
    renderJournal();
    expect(screen.getByText('Штукатурные работы')).toBeInTheDocument();
    expect(screen.queryByText('wt1')).not.toBeInTheDocument();
  });

  it('shows date filter controls', () => {
    renderJournal();
    expect(screen.getByText('Сегодня')).toBeInTheDocument();
    expect(screen.getByText('Все даты')).toBeInTheDocument();
  });
});
