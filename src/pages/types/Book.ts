export type BookStatus = 'quero-ler' | 'lendo' | 'lido';

export interface BookNote {
  id: string;
  text: string;
  createdAt: number;
}

export interface Book {
  id: string;
  googleBooksId?: string;
  title: string;
  author: string;
  coverUrl?: string;
  description?: string;
  status: BookStatus;
  rating: number; // 0-5, 0 = sem avaliação
  review: string;
  notes: BookNote[];
  addedAt: number;
  updatedAt: number;
}
