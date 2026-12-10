import { useEffect, useState } from 'react';
import { Alert, Anchor, Button, Group, Paper, Text, Title } from '@mantine/core';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteCard, errorMessage, getCard } from './api';
import CardImage from './CardImage';
import CardForm from './CardForm';
import type { Card } from './types';

export default function CardDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!card || !window.confirm(`Delete ${card.name} and its image?`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteCard(card.id);
      navigate('/search');
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadCard() {
      setLoading(true);
      setCard(null);
      setError('');
      setEditing(false);
      setMessage('');
      try {
        const cardId = Number(id);
        if (!id || !/^\d+$/.test(id) || !Number.isSafeInteger(cardId) || cardId < 1) {
          throw new Error('Invalid card ID.');
        }
        const result = await getCard(cardId, controller.signal);
        if (!controller.signal.aborted) setCard(result);
      } catch (error) {
        if (!controller.signal.aborted) setError(errorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCard();
    return () => controller.abort();
  }, [id]);

  return (
    <Paper component="section" className="card-details" withBorder p="lg" radius="md" maw={480} mx="auto" aria-labelledby="details-heading">
      <Title order={2} size="h3" id="details-heading" mb="xs">Card details</Title>
      <Anchor component={Link} to="/search">Back to search</Anchor>
      {loading && <Text mt="md" role="status">Loading card…</Text>}
      {error && <Alert color="red" mt="md" role="alert">{error}</Alert>}
      {card && (
        <>
          <Title order={3} size="h4" mt="lg" mb="md">{card.name}</Title>
          <CardImage imageUrl={card.imageUrl} name={card.name} />
          {editing ? (
            <CardForm initialCard={card} onCancel={() => setEditing(false)}
              onSaved={(updated) => {
                setCard(updated);
                setEditing(false);
                setMessage('Card updated.');
              }} />
          ) : (
            <>
              <dl>
                <div><dt>Name</dt><dd>{card.name}</dd></div>
                <div><dt>Set</dt><dd>{card.setName || '—'}</dd></div>
                <div><dt>Color</dt><dd>{card.color || '—'}</dd></div>
                <div><dt>Type</dt><dd>{card.cardType || '—'}</dd></div>
                <div><dt>Rarity</dt><dd>{card.rarity || '—'}</dd></div>
                <div><dt>Quantity</dt><dd>{card.quantity}</dd></div>
                <div><dt>Condition</dt><dd>{card.condition || '—'}</dd></div>
              </dl>
              <Group justify="center" mt="lg">
                <Button type="button" disabled={deleting}
                  onClick={() => { setEditing(true); setMessage(''); }}>Edit card</Button>
                <Button type="button" color="red" variant="light"
                  loading={deleting} onClick={handleDelete}>Delete card</Button>
              </Group>
              {message && <Alert color="green" mt="md" role="status">{message}</Alert>}
            </>
          )}
        </>
      )}
    </Paper>
  );
}
