import { useState } from 'react';
import { Alert, Anchor, Button, Group, Input, Paper, Stack, TextInput, Title } from '@mantine/core';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { addCard, errorMessage, updateCard, uploadCardImage } from './api';
import type { Card } from './types';

interface Props {
  initialCard?: Card;
  onSaved?: (card: Card) => void;
  onCancel?: () => void;
}

const optionalFields = [
  { name: 'setName', label: 'Set name', maxLength: 255 },
  { name: 'color', label: 'Color', maxLength: 100 },
  { name: 'cardType', label: 'Card type', maxLength: 255 },
  { name: 'rarity', label: 'Rarity', maxLength: 100 },
  { name: 'condition', label: 'Condition', maxLength: 100 },
] as const;

export default function CardForm({ initialCard, onSaved, onCancel }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savedId, setSavedId] = useState<number | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const name = value('name');
    const quantity = Number(value('quantity'));
    const file = data.get('file');
    setMessage('');
    setError('');
    setSavedId(null);
    if (!name || !Number.isInteger(quantity) || quantity < 1 || quantity > 2147483647) {
      setError('Enter a card name and a whole-number quantity of at least 1.');
      return;
    }
    if (file instanceof File && file.size > 0 &&
        (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png'].includes(file.type))) {
      setError('Choose a JPEG or PNG image up to 5 MB.');
      return;
    }
    setSaving(true);
    try {
      const details = {
        name,
        quantity,
        setName: value('setName') || null,
        color: value('color') || null,
        cardType: value('cardType') || null,
        rarity: value('rarity') || null,
        condition: value('condition') || null,
      };
      let savedCard = initialCard
        ? await updateCard(initialCard.id, details)
        : await addCard(details);
      if (!initialCard) {
        form.reset();
        setSavedId(savedCard.id);
        setMessage(`${name} added to your collection.`);
      }
      if (file instanceof File && file.size > 0) {
        try {
          savedCard = await uploadCardImage(savedCard.id, file);
        } catch (error) {
          setError(`Card saved, but the image upload failed. ${errorMessage(error)} ${initialCard ? 'Try saving again to retry the upload.' : 'Open the saved card and choose Edit card to retry.'}`);
          return;
        }
      }
      onSaved?.(savedCard);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Paper component="section" withBorder p="lg" radius="md" maw={440} mx="auto" aria-labelledby="form-heading">
      <Title order={2} size="h3" id="form-heading" mb="lg">{initialCard ? 'Edit card' : 'Add a card'}</Title>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={saving}>
          <Stack gap="sm">
            <TextInput id="name" name="name" label="Name" required maxLength={255}
              defaultValue={initialCard?.name ?? ''} />
            {optionalFields.map((field) => (
              <TextInput key={field.name} id={field.name} name={field.name} label={field.label}
                maxLength={field.maxLength} defaultValue={initialCard?.[field.name] ?? ''} />
            ))}
            <TextInput id="quantity" name="quantity" label="Quantity" type="number" min={1}
              max={2147483647} step={1} defaultValue={initialCard?.quantity ?? 1} required />
            <Input.Wrapper label={initialCard ? 'Upload or replace image' : 'Image (optional)'}
              description={initialCard ? 'JPEG or PNG, up to 5 MB. Leave empty to keep the current image.' : 'JPEG or PNG, up to 5 MB.'}
              id="card-image-file">
              <Input id="card-image-file" name="file" type="file" accept="image/jpeg,image/png" mt={4} />
            </Input.Wrapper>
            <Group mt="sm">
              <Button type="submit" loading={saving}>
                {initialCard ? 'Save changes' : 'Add card'}
              </Button>
              {onCancel && <Button type="button" variant="default" onClick={onCancel}>Cancel</Button>}
            </Group>
          </Stack>
        </fieldset>
        {error && <Alert color="red" mt="md" role="alert">{error}</Alert>}
        {message && <Alert color="green" mt="md" role="status">{message}</Alert>}
        {savedId !== null && <Anchor component={Link} to={`/cards/${savedId}`} display="inline-block" mt="sm">View saved card</Anchor>}
      </form>
    </Paper>
  );
}
