import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';
import Login from './src/pages/Login';
import Register from './src/pages/Register';
import Home from './src/pages/Home';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'login' | 'register' | 'home'>('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentScreen('home');
      } else {
        // Correção de fluxo: Só joga para o login se o usuário estiver vindo da Home. 
        // Se ele estiver na tela de registro criando uma conta, ele permanece lá sem interrupção.
        setCurrentScreen((prev) => (prev === 'home' ? 'login' : prev));
      }
      setLoading(false); 
    });

    return unsubscribe; 
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#2ea44f" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />

      {currentScreen === 'home' ? (
        <View style={styles.container}>
          <Home onLogoutSuccess={() => setCurrentScreen('login')} />
        </View>
      ) : (
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={styles.container}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.innerContainer}>
              
              {/* CORREÇÃO DO FOCO: Mudança de operador condicional ternário para curto-circuito (&&).
                Isso impede o React de remontar o componente e perder o foco do teclado a cada caractere.
              */}
              {currentScreen === 'login' && (
                <Login 
                  onNavigateToRegister={() => setCurrentScreen('register')} 
                  onLoginSuccess={() => setCurrentScreen('home')} 
                />
              )}

              {currentScreen === 'register' && (
                <Register onNavigateToLogin={() => setCurrentScreen('login')} />
              )}

            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#121212',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  }
});