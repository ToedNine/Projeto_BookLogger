import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../../firebaseConfig';
import { signOut } from 'firebase/auth';
import LibraryTab from './components/LibraryTab';
import SearchTab from './components/SearchTab';

interface HomeProps {
  onLogoutSuccess: () => void;
}

export default function Home({ onLogoutSuccess }: HomeProps) {
  const [activeTab, setActiveTab] = useState<'library' | 'search' | 'profile'>('library');
  const user = auth.currentUser;

  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onLogoutSuccess();
    } catch (error) {
      console.error("Erro ao deslogar:", error);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'library':
        return <LibraryTab />;
      case 'search':
        return <SearchTab />;
      case 'profile':
        return (
          <View style={styles.contentContainer}>
            <Text style={styles.tabTitle}>Meu Perfil</Text>
            <View style={styles.card}>
              <Text style={styles.emailText}>E-mail: {user?.email}</Text>
              <Text style={styles.emailText}>ID: {user?.uid?.substring(0, 8)}...</Text>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutButtonText}>Sair da Conta</Text>
            </TouchableOpacity>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.mainContent, { paddingTop: Platform.OS === 'web' ? 20 : insets.top }]}>
        {renderTabContent()}
      </View>

      <View style={[
        styles.tabBar,
        {
          paddingBottom: Platform.OS === 'web' ? 10 : (insets.bottom > 0 ? insets.bottom : 10),
          height: Platform.OS === 'web' ? 65 : (60 + (insets.bottom > 0 ? insets.bottom : 10))
        }
      ]}>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('library')}>
          <Ionicons
            name={activeTab === 'library' ? 'book' : 'book-outline'}
            size={24}
            color={activeTab === 'library' ? '#2ea44f' : '#888888'}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'library' ? '#2ea44f' : '#888888' }]}>
            Biblioteca
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('search')}>
          <Ionicons
            name={activeTab === 'search' ? 'search' : 'search-outline'}
            size={24}
            color={activeTab === 'search' ? '#2ea44f' : '#888888'}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'search' ? '#2ea44f' : '#888888' }]}>
            Adicionar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('profile')}>
          <Ionicons
            name={activeTab === 'profile' ? 'person' : 'person-outline'}
            size={24}
            color={activeTab === 'profile' ? '#2ea44f' : '#888888'}
          />
          <Text style={[styles.tabLabel, { color: activeTab === 'profile' ? '#2ea44f' : '#888888' }]}>
            Perfil
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#121212',
  },
  mainContent: {
    flex: 1,
    width: '100%',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#1e1e1e',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333333',
    marginBottom: 20,
    alignItems: 'center',
  },
  cardText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
  emailText: {
    color: '#aaaaaa',
    fontSize: 14,
    marginBottom: 5,
  },
  logoutButton: {
    width: '100%',
    height: 50,
    backgroundColor: '#ff6b6b',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333333',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: 45,
    marginTop: 5,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
});
