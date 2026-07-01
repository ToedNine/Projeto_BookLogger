import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Unsubscribe,
} from 'firebase/firestore';
// ATENÇÃO: ajuste este caminho conforme a posição real da pasta services/
// em relação ao seu firebaseConfig.ts. Se Home.tsx usa '../../firebaseConfig',
// e este arquivo está em Home.tsx/services/, o caminho correto é um nível a mais.
import { db, auth } from '../../../firebaseConfig';
import { Book, BookNote, BookStatus } from '../types/Book';

function booksCollection() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  return collection(db, 'users', uid, 'books');
}

function bookDoc(bookId: string) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  return doc(db, 'users', uid, 'books', bookId);
}

export function subscribeToBooks(
  onChange: (books: Book[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    onChange([]);
    return () => {};
  }

  const q = query(booksCollection(), orderBy('addedAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const books: Book[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          googleBooksId: data.googleBooksId ?? undefined,
          title: data.title,
          author: data.author,
          coverUrl: data.coverUrl ?? undefined,
          description: data.description ?? undefined,
          status: (data.status as BookStatus) || 'quero-ler',
          rating: data.rating || 0,
          review: data.review || '',
          notes: data.notes || [],
          addedAt: data.addedAt || 0,
          updatedAt: data.updatedAt || 0,
        };
      });
      onChange(books);
    },
    (error) => {
      console.error('Erro ao carregar biblioteca:', error);
      onError?.(error as Error);
    }
  );
}

export async function addBookManually(book: {
  title: string;
  author: string;
  coverUrl?: string;
  description?: string;
}): Promise<void> {
  const now = Date.now();
  await addDoc(booksCollection(), {
    googleBooksId: null,
    title: book.title,
    author: book.author,
    coverUrl: book.coverUrl || null,
    description: book.description || null,
    status: 'quero-ler' as BookStatus,
    rating: 0,
    review: '',
    notes: [],
    addedAt: now,
    updatedAt: now,
  });
}

export async function updateBookStatus(bookId: string, status: BookStatus): Promise<void> {
  await updateDoc(bookDoc(bookId), { status, updatedAt: Date.now() });
}

export async function updateBookRating(bookId: string, rating: number): Promise<void> {
  await updateDoc(bookDoc(bookId), { rating, updatedAt: Date.now() });
}

export async function updateBookReview(bookId: string, review: string): Promise<void> {
  await updateDoc(bookDoc(bookId), { review, updatedAt: Date.now() });
}

export async function addBookNote(
  bookId: string,
  currentNotes: BookNote[],
  text: string
): Promise<void> {
  const newNote: BookNote = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    createdAt: Date.now(),
  };
  await updateDoc(bookDoc(bookId), {
    notes: [...currentNotes, newNote],
    updatedAt: Date.now(),
  });
}

export async function deleteBookNote(
  bookId: string,
  currentNotes: BookNote[],
  noteId: string
): Promise<void> {
  await updateDoc(bookDoc(bookId), {
    notes: currentNotes.filter((n) => n.id !== noteId),
    updatedAt: Date.now(),
  });
}

export async function deleteBook(bookId: string): Promise<void> {
  await deleteDoc(bookDoc(bookId));
}
