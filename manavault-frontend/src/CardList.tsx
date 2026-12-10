import { useEffect, useState } from 'react';
import { Alert, Anchor, Button, Group, Paper, Text, TextInput, Title } from '@mantine/core';
import { errorMessage, getCards } from './api';
import type { Card } from './types';
import { Link, useSearchParams } from 'react-router-dom';
import CardImage from './CardImage';

export default function CardList() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') ?? '';

  const searchTerm = search.trim().toLowerCase();
  const filteredCards = cards.filter((card) => card.name.toLowerCase().includes(searchTerm));
  const totalCards = cards.reduce((total, card) => total + card.quantity, 0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCards() {
      setLoading(true);
      setError('');
      try {
        const result = await getCards(controller.signal);
        if (!controller.signal.aborted) setCards(result);
      } catch (error) {
        if (!controller.signal.aborted) setError(errorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCards();
    return () => controller.abort();
  }, [reload]);

  return (
    <Paper component="section" className="search-page" withBorder p="lg" radius="md" mx="auto" aria-labelledby="collection-heading">
      <Group justify="space-between" mb="md">
        <Title order={2} size="h3" id="collection-heading">Search cards</Title>
        <Button type="button" variant="default" disabled={loading}
          onClick={() => setReload((current) => current + 1)}>Refresh</Button>
      </Group>
      <TextInput id="card-search" label="Search by name" type="search" value={search}
        onChange={(event) => setSearchParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} />
      {error && <Alert color="red" mt="md" role="alert">{error}</Alert>}
      {loading ? <Text mt="md" role="status">Loading cards…</Text> : (
        <>
          {!error && <Text c="dimmed" size="sm" mt="md">{totalCards} cards collected</Text>}
          {cards.length === 0 ? (
            !error && <p>No cards yet. Use the Add a card page to start your collection.</p>
          ) : filteredCards.length === 0 ? (
            <p role="status">No cards match your search.</p>
          ) : (
            <ul className="card-list">
              {filteredCards.map((card) => (
                <li key={card.id}>
                  <Anchor component={Link} to={`/cards/${card.id}`} className="card-link" underline="never" aria-label={`View details for ${card.name}`}>
                    <CardImage imageUrl={card.imageUrl} name={card.name} />
                    <Text className="card-caption" fw={600} size="sm" lh={1.4}>{card.name}</Text>
                  </Anchor>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Paper>
  );
}
