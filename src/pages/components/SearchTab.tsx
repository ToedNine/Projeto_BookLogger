import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addBookManually } from '../services/firestoreBooks';

type StatusMessage = { type: 'success' | 'error'; text: string } | null;

export default function SearchTab() {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<StatusMessage>(null);

  const resetForm = () => {
    setTitle('');
    setAuthor('');
    setCoverUrl('');
    setDescription('');
  };

  const showStatus = (message: StatusMessage) => {
    setStatus(message);
    setTimeout(() => setStatus(null), 3000);
  };

  const handleSave = async () => {
    if (!title.trim() || !author.trim()) {
      showStatus({ type: 'error', text: 'Preencha ao menos o título e o autor.' });
      return;
    }
    setSaving(true);
    try {
      await addBookManually({
        title: title.trim(),
        author: author.trim(),
        coverUrl: coverUrl.trim() || undefined,
        description: description.trim() || undefined,
      });
      showStatus({ type: 'success', text: 'Livro adicionado à sua biblioteca.' });
      resetForm();
    } catch (error) {
      showStatus({ type: 'error', text: 'Não foi possível adicionar o livro.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Adicionar Livro</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Título *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Ex: Dom Casmurro"
          placeholderTextColor="#888888"
        />

        <Text style={styles.label}>Autor *</Text>
        <TextInput
          style={styles.input}
          value={author}
          onChangeText={setAuthor}
          placeholder="Ex: Machado de Assis"
          placeholderTextColor="#888888"
        />

        <Text style={styles.label}>URL da capa (opcional)</Text>
        <TextInput
          style={styles.input}
          value={coverUrl}
          onChangeText={setCoverUrl}
          placeholder="https://..."
          placeholderTextColor="#888888"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Descrição (opcional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Sinopse ou observações"
          placeholderTextColor="#888888"
          multiline
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <Ionicons name="add" size={18} color="#ffffff" />
              <Text style={styles.saveButtonText}>Adicionar à Biblioteca</Text>
            </>
          )}
        </TouchableOpacity>

        {status && (
          <View
            style={[
              styles.statusBox,
              status.type === 'success' ? styles.statusSuccess : styles.statusError,
            ]}
          >
            <Ionicons
              name={status.type === 'success' ? 'checkmark-circle' : 'alert-circle'}
              size={16}
              color={status.type === 'success' ? '#2ea44f' : '#ff6b6b'}
            />
            <Text
              style={[
                styles.statusText,
                { color: status.type === 'success' ? '#2ea44f' : '#ff6b6b' },
              ]}
            >
              {status.text}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#1e1e1e',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    padding: 16,
  },
  label: {
    color: '#aaaaaa',
    fontSize: 13,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 15,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: '#2ea44f',
    borderRadius: 8,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 12,
    borderWidth: 1,
  },
  statusSuccess: {
    backgroundColor: 'rgba(46, 164, 79, 0.1)',
    borderColor: '#2ea44f',
  },
  statusError: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderColor: '#ff6b6b',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
});
