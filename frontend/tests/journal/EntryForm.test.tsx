import { render, screen, waitFor } from '@testing-library/react';
import { App as AntApp } from 'antd';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { EntryForm } from '../../src/journal/EntryForm';

vi.mock('../../src/api/client', () => ({
  api: {
    get: vi.fn((url: string) => {
      if (url === '/work-types') {
        return Promise.resolve({
          data: [{ id: 'wt-1', name: 'Кладка перегородок' }],
        });
      }
      if (url === '/measurement-units') {
        return Promise.resolve({ data: [{ id: 'u1', name: 'м³' }] });
      }
      if (url === '/executors') {
        return Promise.resolve({ data: [{ id: 'ex1', fullName: 'Петров П.П.' }] });
      }
      return Promise.resolve({ data: [] });
    }),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

function renderForm() {
  return render(
    <AntApp>
      <EntryForm open onClose={vi.fn()} onCreated={vi.fn()} />
    </AntApp>,
  );
}

describe('EntryForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses Select for work type, not free-text input', async () => {
    renderForm();

    await waitFor(() => {
      expect(screen.getByText('Вид работ')).toBeInTheDocument();
    });

    const workTypeField = document.querySelector('#workTypeId');
    expect(workTypeField).toBeTruthy();
    expect(workTypeField?.closest('.ant-select')).toBeTruthy();

    const textInputs = document.querySelectorAll('input[type="text"]');
    const names = Array.from(textInputs).map((el) => el.getAttribute('id') ?? '');
    expect(names.some((n) => n.includes('workType') && !n.includes('workTypeId'))).toBe(
      false,
    );
  });
});
