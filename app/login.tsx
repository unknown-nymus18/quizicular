import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import CustomInput from '@/components/ui/CustomInput';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FormScreen from '@/components/ui/FormScreen';
import { gradients } from '@/constants/theme';
import { formStyles } from '@/constants/formStyles';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function loginUser() {
    if (isLoading) return;
    if (!email.trim() || !password) {
      setMessage('Enter your email and password.');
      return;
    }
    setMessage('');
    setIsLoading(true);
    try {
      // Once logged in, the root layout switches to the tabs.
      await login(email.trim(), password);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error logging in');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <FormScreen background={gradients.page}>
      <Text style={formStyles.title}>Log Into Account</Text>
      {message ? (
        <ErrorMessage>{message}</ErrorMessage>
      ) : (
        <Text style={formStyles.subtitle}>
          Join Quizicular to create and take quizzes on any topic!
        </Text>
      )}
      <CustomInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="Enter email here"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />
      <CustomInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter Password Here"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        onSubmitEditing={loginUser}
      />
      <CustomButton
        title={isLoading ? 'Logging in...' : 'Login'}
        disabled={isLoading}
        onPress={loginUser}
        style={styles.button}
      />
      <Link href="/register" style={formStyles.link}>
        No account yet? Create one
      </Link>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: 8 },
});
