import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Book, BookStatus } from '../types/Book';
import {
  updateBookStatus,
  updateBookRating,
  updateBookReview,
  addBookNote,
  deleteBookNote,
  deleteBook,
} from '../services/firestoreBooks';
import { showAlert } from '../utils/alert';
interface Props {
  book: Book | null;
  visible: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: BookStatus; label: string }[] = [
  { value: 'quero-ler', label: 'Quero Ler' },
  { value: 'lendo', label: 'Lendo' },
  { value: 'lido', label: 'Lido' },
];

export default function BookDetailModal({ book, visible, onClose }: Props) {
  const [review, setReview] = useState('');
  const [noteText, setNoteText] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    setReview(book?.review || '');
  }, [book?.id]);

  if (!book) return null;

  const handleStatusChange = async (status: BookStatus) => {
    try {
      await updateBookStatus(book.id, status);
    } catch {
      showAlert('Erro', 'Não foi possível atualizar o status.');
    }
  };

  const handleRating = async (rating: number) => {
    try {
      await updateBookRating(book.id, rating === book.rating ? 0 : rating);
    } catch {
      showAlert('Erro', 'Não foi possível salvar a avaliação.');
    }
  };

  const handleSaveReview = async () => {
    setSavingReview(true);
    try {
      await updateBookReview(book.id, review);
    } catch {
      showAlert('Erro', 'Não foi possível salvar a resenha.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await addBookNote(book.id, book.notes, noteText.trim());
      setNoteText('');
    } catch {
      showAlert('Erro', 'Não foi possível adicionar a nota.');
    } finally {
      setAddingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await deleteBookNote(book.id, book.notes, noteId);
    } catch {
      showAlert('Erro', 'Não foi possível excluir a nota.');
    }
  };

  const handleDeleteBook = async () => {
    try {
      await deleteBook(book.id);
      onClose();
    } catch {
      showAlert('Erro', 'Não foi possível remover o livro.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Detalhes do Livro
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.bookHeader}>
              {book.coverUrl ? (
                <Image source={{ uri: book.coverUrl }} style={styles.cover} />
              ) : (
                <View style={[styles.cover, styles.coverPlaceholder]}>
                  <Ionicons name="book-outline" size={28} color="#666666" />
                </View>
              )}
              <View style={styles.bookHeaderInfo}>
                <Text style={styles.bookTitle}>{book.title}</Text>
                <Text style={styles.bookAuthor}>{book.author}</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Status</Text>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.statusOption, book.status === opt.value && styles.statusOptionActive]}
                  onPress={() => handleStatusChange(opt.value)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      book.status === opt.value && styles.statusOptionTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Avaliação</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity key={n} onPress={() => handleRating(n)}>
                  <Ionicons
                    name={n <= book.rating ? 'star' : 'star-outline'}
                    size={28}
                    color="#f2a93b"
                    style={{ marginRight: 6 }}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Resenha</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={review}
              onChangeText={setReview}
              placeholder="Escreva sua resenha sobre o livro..."
              placeholderTextColor="#888888"
              multiline
            />
            <TouchableOpacity style={styles.saveReviewButton} onPress={handleSaveReview} disabled={savingReview}>
              {savingReview ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.saveReviewButtonText}>Salvar Resenha</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.sectionLabel}>Notas</Text>
            <View style={styles.noteInputRow}>
              <TextInput
                style={[styles.input, styles.noteInput]}
                value={noteText}
                onChangeText={setNoteText}
                placeholder="Adicionar uma anotação..."
                placeholderTextColor="#888888"
                multiline
              />
              <TouchableOpacity style={styles.addNoteButton} onPress={handleAddNote} disabled={addingNote}>
                {addingNote ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Ionicons name="add" size={20} color="#ffffff" />
                )}
              </TouchableOpacity>
            </View>

            {book.notes.length === 0 ? (
              <Text style={styles.emptyNotesText}>Nenhuma nota ainda.</Text>
            ) : (
              [...book.notes]
                .sort((a, b) => b.createdAt - a.createdAt)
                .map((note) => (
                  <View key={note.id} style={styles.noteCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.noteText}>{note.text}</Text>
                      <Text style={styles.noteDate}>
                        {new Date(note.createdAt).toLocaleDateString('pt-BR')}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteNote(note.id)}>
                      <Ionicons name="trash-outline" size={18} color="#ff6b6b" />
                    </TouchableOpacity>
                  </View>
                ))
            )}

            <TouchableOpacity style={styles.deleteBookButton} onPress={handleDeleteBook}>
              <Ionicons name="trash-outline" size={16} color="#ff6b6b" />
              <Text style={styles.deleteBookButtonText}>Remover da Biblioteca</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  bookHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  cover: {
    width: 70,
    height: 100,
    borderRadius: 6,
    backgroundColor: '#2a2a2a',
  },
  coverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookHeaderInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  bookTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  bookAuthor: {
    color: '#aaaaaa',
    fontSize: 13,
    marginTop: 6,
  },
  sectionLabel: {
    color: '#888888',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginTop: 18,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
  },
  statusOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginRight: 8,
  },
  statusOptionActive: {
    backgroundColor: '#2ea44f',
    borderColor: '#2ea44f',
  },
  statusOptionText: {
    color: '#aaaaaa',
    fontSize: 12,
    fontWeight: '600',
  },
  statusOptionTextActive: {
    color: '#ffffff',
  },
  starsRow: {
    flexDirection: 'row',
  },
  input: {
    backgroundColor: '#1e1e1e',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 14,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  saveReviewButton: {
    backgroundColor: '#2ea44f',
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  saveReviewButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noteInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  noteInput: {
    flex: 1,
    minHeight: 46,
  },
  addNoteButton: {
    width: 42,
    height: 42,
    backgroundColor: '#2ea44f',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyNotesText: {
    color: '#666666',
    fontSize: 13,
    marginTop: 12,
    fontStyle: 'italic',
  },
  noteCard: {
    flexDirection: 'row',
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    padding: 12,
    marginTop: 10,
    alignItems: 'flex-start',
  },
  noteText: {
    color: '#ffffff',
    fontSize: 13,
    lineHeight: 18,
  },
  noteDate: {
    color: '#666666',
    fontSize: 11,
    marginTop: 6,
  },
  deleteBookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 10,
    padding: 10,
  },
  deleteBookButtonText: {
    color: '#ff6b6b',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
});
