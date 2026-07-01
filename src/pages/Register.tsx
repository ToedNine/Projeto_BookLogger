import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../../firebaseConfig'; 
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

interface RegisterProps {
  onNavigateToLogin: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register({ onNavigateToLogin }: RegisterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateName = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return 'O nome é obrigatório.';
    if (trimmed.length < 10) return 'O nome deve ter no mínimo 10 caracteres.';
    if (trimmed.length > 60) return 'O nome deve ter no máximo 60 caracteres.';
    return undefined;
  };

  const validateEmail = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return 'O e-mail é obrigatório.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Informe um e-mail válido.';
    return undefined;
  };

  const validatePassword = (value: string): string | undefined => {
    if (!value) return 'A senha é obrigatória.';
    if (value.length < 6) return 'A senha deve ter no mínimo 6 caracteres.';
    return undefined;
  };

  const validateConfirmPassword = (value: string, currentPassword: string): string | undefined => {
    if (!value) return 'Confirme sua senha.';
    if (value !== currentPassword) return 'As senhas não coincidem.';
    return undefined;
  };

  const handleNameChange = (text: string) => {
    setName(text);
    setErrors((prev) => ({ ...prev, name: validateName(text) }));
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    setErrors((prev) => ({ ...prev, email: validateEmail(text) }));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setErrors((prev) => ({
      ...prev,
      password: validatePassword(text),
      confirmPassword: confirmPassword
        ? validateConfirmPassword(confirmPassword, text)
        : prev.confirmPassword,
    }));
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(text, password) }));
  };

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(confirmPassword, password),
    };
    setErrors(newErrors);
    return Object.values(newErrors).every((error) => !error);
  };

  const handleRegister = async () => {
    if (!validateAll()) {
      return; 
    }
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        createdAt: new Date().toISOString()
      });
      
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setErrors((prev) => ({ ...prev, email: 'Este e-mail já está cadastrado.' }));
      } else if (error.code === 'auth/invalid-email') {
        setErrors((prev) => ({ ...prev, email: 'Formato de e-mail inválido.' }));
      } else if (error.code === 'auth/weak-password') {
        setErrors((prev) => ({ ...prev, password: 'A senha escolhida é muito fraca.' }));
      } else {
        setErrors((prev) => ({ ...prev, email: 'Erro ao criar conta. Tente novamente.' }));
        console.error("Erro no registro Firebase:", error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crie sua conta</Text>

      {/* Campo de Nome */}
      <TextInput
        style={[styles.input, errors.name && styles.inputError]}
        placeholder="Nome Completo"
        placeholderTextColor="#777"
        value={name}
        onChangeText={handleNameChange}
      />
      {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

      {/* Campo de E-mail */}
      <TextInput
        style={[styles.input, errors.email && styles.inputError]}
        placeholder="E-mail"
        placeholderTextColor="#777"
        value={email}
        onChangeText={handleEmailChange}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

      {/* Campo de Senha */}
      <View style={[styles.passwordContainer, errors.password && styles.inputError]}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Senha"
          placeholderTextColor="#777"
          value={password}
          onChangeText={handlePasswordChange}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity
          onPress={() => setShowPassword((prev) => !prev)}
          style={styles.eyeButton}
        >
          <Ionicons
            name={showPassword ? 'eye-off' : 'eye'}
            size={22}
            color="#999"
          />
        </TouchableOpacity>
      </View>
      {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

      {/* Campo de Confirmar Senha */}
      <View style={[styles.passwordContainer, errors.confirmPassword && styles.inputError]}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Confirmar Senha"
          placeholderTextColor="#777"
          value={confirmPassword}
          onChangeText={handleConfirmPasswordChange}
          secureTextEntry={!showConfirmPassword}
        />
        <TouchableOpacity
          onPress={() => setShowConfirmPassword((prev) => !prev)}
          style={styles.eyeButton}
        >
          <Ionicons
            name={showConfirmPassword ? 'eye-off' : 'eye'}
            size={22}
            color="#999"
          />
        </TouchableOpacity>
      </View>
      {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Cadastrar</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onNavigateToLogin} style={styles.linkContainer}>
        <Text style={styles.linkText}>Já tem uma conta? <Text style={styles.linkHighlight}>Faça Login</Text></Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#333333',
  },
  passwordContainer: {
    width: '100%',
    height: 50,
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#333333',
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#ffffff',
  },
  eyeButton: {
    paddingHorizontal: 14,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputError: {
    borderColor: '#ff6b6b',
  },
  errorText: {
    width: '100%',
    color: '#ff6b6b',
    fontSize: 13,
    marginBottom: 10,
    marginLeft: 4,
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#2ea44f',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkContainer: {
    marginTop: 20,
  },
  linkText: {
    color: '#aaaaaa',
    fontSize: 14,
  },
  linkHighlight: {
    color: '#2ea44f',
    fontWeight: 'bold',
  },
});