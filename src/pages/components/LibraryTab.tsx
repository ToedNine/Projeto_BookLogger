import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { subscribeToBooks } from '../services/firestoreBooks';
import { Book, BookStatus } from '../types/Book';
import BookDetailModal from './BookDetailModal';

const STATUS_LABELS: Record<BookStatus, string> = {
  'quero-ler': 'Quero Ler',
  lendo: 'Lendo',
  lido: 'Lido',
};

const STATUS_COLORS: Record<BookStatus, string> = {
  'quero-ler': '#888888',
  lendo: '#f2a93b',
  lido: '#2ea44f',
};

export default function LibraryTab() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToBooks((updatedBooks) => {
      setBooks(updatedBooks);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Mantém o modal de detalhes sincronizado quando o livro selecionado muda no Firestore
  useEffect(() => {
    if (!selectedBook) return;
    const updated = books.find((b) => b.id === selectedBook.id);
    if (updated) setSelectedBook(updated);
  }, [books]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#2ea44f" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Minha Biblioteca</Text>

      {books.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="library-outline" size={40} color="#555555" />
          <Text style={styles.emptyText}>
            Seus livros salvos aparecerão aqui. Vá até a aba Buscar para adicionar o primeiro.
          </Text>
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => setSelectedBook(item)}>
              {item.coverUrl ? (
                <Image source={{ uri: item.coverUrl }} style={styles.cover} />
              ) : (
                <View style={[styles.cover, styles.coverPlaceholder]}>
                  <Ionicons name="book-outline" size={24} color="#666666" />
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.bookTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.bookAuthor} numberOfLines={1}>
                  {item.author}
                </Text>
                <View style={styles.metaRow}>
                  <View style={[styles.statusBadge, { borderColor: STATUS_COLORS[item.status] }]}>
                    <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>
                      {STATUS_LABELS[item.status]}
                    </Text>
                  </View>
                  {item.rating > 0 && (
                    <View style={styles.metaItem}>
                      <Ionicons name="star" size={12} color="#f2a93b" />
                      <Text style={styles.metaText}>{item.rating}/5</Text>
                    </View>
                  )}
                  {item.notes.length > 0 && (
                    <View style={styles.metaItem}>
                      <Ionicons name="document-text-outline" size={12} color="#888888" />
                      <Text style={styles.metaText}>{item.notes.length}</Text>
                    </View>
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666666" />
            </TouchableOpacity>
          )}
        />
      )}

      <BookDetailModal book={selectedBook} visible={!!selectedBook} onClose={() => setSelectedBook(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: '#888888',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  cover: {
    width: 48,
    height: 70,
    borderRadius: 4,
    backgroundColor: '#2a2a2a',
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  bookTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  bookAuthor: {
    color: '#aaaaaa',
    fontSize: 12,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  metaText: {
    color: '#888888',
    fontSize: 11,
    marginLeft: 3,
  },
});
