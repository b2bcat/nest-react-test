import { fireEvent, render, screen } from '@testing-library/react';
import { App as AntApp } from 'antd';
import { AxiosError } from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../../src/auth/LoginPage';

const login = vi.fn();

vi.mock('../../src/auth/AuthContext', () => ({
  useAuth: () => ({
    login,
    isAuthenticated: false,
    token: null,
    role: null,
    logout: vi.fn(),
  }),
}));

function renderLogin() {
  return render(
    <AntApp>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AntApp>,
  );
}

describe('LoginPage', () => {
  it('shows error on failed login', async () => {
    login.mockRejectedValueOnce(
      new AxiosError('Unauthorized', undefined, undefined, undefined, {
        status: 401,
        data: { message: 'Invalid credentials' },
        headers: {},
        statusText: 'Unauthorized',
        config: {} as never,
      }),
    );
    renderLogin();

    fireEvent.change(screen.getByLabelText('Логин'), { target: { value: 'wrong' } });
    fireEvent.change(screen.getByLabelText('Пароль'), { target: { value: 'wrong' } });
    const form = screen.getByRole('button', { name: 'Войти' }).closest('form');
    fireEvent.submit(form!);

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Неверный логин или пароль');
    expect(login).toHaveBeenCalledWith('wrong', 'wrong');
  });
});
