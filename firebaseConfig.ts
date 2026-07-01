import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyCLnFfdkRGbE0NDbpb-gT4PmMp0TrYWW2Q",
  authDomain: "booklogger-ca186.firebaseapp.com",
  projectId: "booklogger-ca186",
  storageBucket: "booklogger-ca186.firebasestorage.app",
  messagingSenderId: "611997802149",
  appId: "1:611997802149:web:2c2374008471a898c9f74c",
  measurementId: "G-V8H88VVCMV"
};

const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, {
  persistence: Platform.OS === 'web' 
    ? browserLocalPersistence 
    : getReactNativePersistence(AsyncStorage),
});

const db = getFirestore(app);

export { auth, db };