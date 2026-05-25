import { Button, Layout, Typography } from 'antd';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const { Header, Content } = Layout;

export function AppLayout() {
  const { logout, role } = useAuth();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#001529',
        }}
      >
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          Журнал работ
        </Typography.Title>
        <div>
          <Typography.Text style={{ color: '#fff', marginRight: 16 }}>
            {role}
          </Typography.Text>
          <Button onClick={logout}>Выйти</Button>
        </div>
      </Header>
      <Content style={{ padding: 24 }}>
        <Outlet />
      </Content>
    </Layout>
  );
}
