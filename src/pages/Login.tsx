import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Importações do Firebase
import { auth } from '../../firebaseConfig'; // Certifique-se de ajustar este caminho se necessário
import { signInWithEmailAndPassword } from 'firebase/auth';

interface LoginProps {
  onNavigateToRegister: () => void;
  onLoginSuccess: () => void; // Função para direcionar para as páginas principais
}

interface FormErrors {
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ onNavigateToRegister, onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [showPassword, setShowPassword] = useState(false);

  // --- Validadores individuais ---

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

  // --- Handlers de mudança com validação em tempo real ---

  const handleEmailChange = (text: string) => {
    setEmail(text);
    setErrors((prev) => ({ ...prev, email: validateEmail(text) }));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setErrors((prev) => ({ ...prev, password: validatePassword(text) }));
  };

  // --- Validação final antes de submeter ---

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(newErrors);
    return Object.values(newErrors).every((error) => !error);
  };

  // --- Lógica assíncrona com o Firebase ---
  const handleLogin = async () => {
    if (!validateAll()) {
      return; // Sem alertas. Apenas barra a execução se houver erros visíveis.
    }

    try {
      // Executa o login com e-mail e senha no Auth do Firebase
      await signInWithEmailAndPassword(auth, email, password);
      
      // Redireciona direto para o app após o login bem-sucedido
      onLoginSuccess();
    } catch (error: any) {
      // Mapeia os erros comuns de autenticação do Firebase diretamente nos estados de erro da tela
      if (
        error.code === 'auth/invalid-credential' || 
        error.code === 'auth/user-not-found' || 
        error.code === 'auth/wrong-password'
      ) {
        setErrors((prev) => ({ ...prev, email: 'E-mail ou senha incorretos.' }));
      } else if (error.code === 'auth/invalid-email') {
        setErrors((prev) => ({ ...prev, email: 'Formato de e-mail inválido.' }));
      } else {
        // Fallback genérico para falhas de rede ou de servidor
        setErrors((prev) => ({ ...prev, email: 'Erro ao conectar. Tente novamente.' }));
        console.error("Erro no login Firebase:", error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Booklogger</Text>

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

      {/* Campo de Senha com botão de mostrar/ocultar */}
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

      {/* Botão de Entrar */}
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>

      {/* Link para a tela de Registro */}
      <TouchableOpacity onPress={onNavigateToRegister} style={styles.linkContainer}>
        <Text style={styles.linkText}>
          Não tem uma conta? <Text style={styles.linkHighlight}>Cadastre-se</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,                    // Ocupa a tela inteira para o fundo escuro funcionar perfeitamente
    width: '100%',
    paddingHorizontal: 20,
    justifyContent: 'center',   // Centraliza verticalmente assim como o Register
    alignItems: 'center',
    backgroundColor: '#121212', // Fundo escuro idêntico ao Register
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',           // Texto em branco
    marginBottom: 30,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#1e1e1e', // Cor interna dos inputs mais clara para profundidade
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#ffffff',           // Cor do texto digitado em branco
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
    borderColor: '#ff6b6b',     // Vermelho suave adequado para telas escuras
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
    backgroundColor: '#2ea44f', // Verde de destaque reajustado para Dark Mode
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  linkContainer: {
    marginTop: 20,
  },
  linkText: {
    color: '#aaaaaa',           // Texto secundário cinza claro
    fontSize: 14,
  },
  linkHighlight: {
    color: '#2ea44f',
    fontWeight: 'bold',
  },
});