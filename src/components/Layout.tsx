import { Anchor, Group } from '@mantine/core';
import { Link, Outlet } from 'react-router';

export default function Layout() {
  return (
    <div>
      <Group
        justify="flex-start"
        gap="lg"
        px="xl"
        py="sm"
        style={{ borderBottom: '1px solid #dee2e6' }}
      >
        <Anchor component={Link} to="/" underline="never">
          На главную
        </Anchor>
        <Anchor component={Link} to="/lookup" underline="never" data-testid="nav-lookup">
          Мои брони
        </Anchor>
      </Group>
      <Outlet />
    </div>
  );
}
