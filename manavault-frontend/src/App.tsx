import { HashRouter, Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Anchor, Container, Group, Title } from '@mantine/core';
import CardForm from './CardForm';
import CardList from './CardList';
import CardDetails from './CardDetails';

export default function App() {
  return (
    <HashRouter>
      <Container component="main" size="md" py="xl">
        <Title order={1} ta="center" size="h2">ManaVault</Title>
        <Group component="nav" aria-label="Main navigation" justify="center" gap="xs" mt="md" mb="xl">
          <Anchor component={NavLink} className="nav-tab" underline="never" to="/search">Search cards</Anchor>
          <Anchor component={NavLink} className="nav-tab" underline="never" to="/add">Add a card</Anchor>
        </Group>
        <Routes>
          <Route path="/" element={<Navigate to="/search" replace />} />
          <Route path="/add" element={<CardForm />} />
          <Route path="/search" element={<CardList />} />
          <Route path="/cards/:id" element={<CardDetails />} />
          <Route path="*" element={
            <section><h2>Page not found</h2><Link to="/search">Back to search</Link></section>
          } />
        </Routes>
      </Container>
    </HashRouter>
  );
}
