import type { Card, NewCard } from './types';

const API_URL = '/api/cards';

async function checkResponse(response: Response): Promise<void> {
  if (response.ok) return;
  if (response.status === 400) {
    throw new Error('Check the card details. Name is required and quantity must be at least 1.');
  }
  if (response.status === 404) throw new Error('This card could not be found. Refresh the list.');
  throw new Error(`The server could not complete the request (${response.status}).`);
}

export async function getCards(signal?: AbortSignal): Promise<Card[]> {
  const response = await fetch(API_URL, { signal });
  await checkResponse(response);
  return response.json();
}

export async function getCard(id: number, signal?: AbortSignal): Promise<Card> {
  const response = await fetch(`${API_URL}/${id}`, { signal });
  await checkResponse(response);
  return response.json();
}

export async function addCard(card: NewCard): Promise<Card> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(card),
  });
  await checkResponse(response);
  return response.json();
}

export async function updateCard(id: number, card: NewCard): Promise<Card> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(card),
  });
  await checkResponse(response);
  return response.json();
}

export async function deleteCard(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  await checkResponse(response);
}

export async function uploadCardImage(id: number, file: File): Promise<Card> {
  const data = new FormData();
  data.append('file', file);
  const response = await fetch(`${API_URL}/${id}/image`, { method: 'POST', body: data });
  if (!response.ok) {
    if (response.status === 400 || response.status === 413) {
      throw new Error('Choose a JPEG or PNG image up to 5 MB.');
    }
    await checkResponse(response);
  }
  return response.json();
}

export function errorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return 'Could not reach ManaVault. Make sure the backend is running at localhost:8080.';
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
