import { Alert, App, Button, Card, Form, Input, Typography } from 'antd';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    setLoginError(null);
    try {
      await login(values.username, values.password);
    } catch (err) {
      const text =
        isAxiosError(err) && err.response?.status === 401
          ? 'Неверный логин или пароль'
          : 'Не удалось войти. Проверьте, что backend запущен.';
      setLoginError(text);
      message.error(text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 80 }}>
      <Card style={{ width: 360 }}>
        <Typography.Title level={3}>Журнал работ</Typography.Title>
        {loginError && (
          <Alert
            type="error"
            message={loginError}
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="username" label="Логин" rules={[{ required: true }]}>
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Войти
          </Button>
        </Form>
      </Card>
    </div>
  );
}
