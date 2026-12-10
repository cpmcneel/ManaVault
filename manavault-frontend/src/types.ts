export interface Card {
  id: number;
  name: string;
  setName: string | null;
  color: string | null;
  cardType: string | null;
  rarity: string | null;
  quantity: number;
  condition: string | null;
  imageUrl?: string | null;
}

export type NewCard = Omit<Card, 'id' | 'imageUrl'>;
