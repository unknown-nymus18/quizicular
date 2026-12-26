import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import CustomInput from '@/components/ui/CustomInput';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FormScreen from '@/components/ui/FormScreen';
import { formStyles } from '@/constants/formStyles';
import { gradients } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function registerUser() {
    if (isLoading) return;
    const details = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      password,
      confirm_password: confirmPassword,
    };
    if (Object.values(details).some((value) => !value)) {
      setMessage('Fill in all the fields.');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('The passwords do not match.');
      return;
    }

    setMessage('');
    setIsLoading(true);
    try {
      // Once logged in, the root layout switches to the tabs.
      await register(details);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error creating account');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <FormScreen background={gradients.page}>
      <Text style={formStyles.title}>Create An Account</Text>
      <Text style={formStyles.subtitle}>
        Join Quizicular to create and take quizzes on any topic!
      </Text>
      <CustomInput
        label="First Name"
        value={firstName}
        onChangeText={setFirstName}
        placeholder="Enter First Name Here"
        autoComplete="given-name"
      />
      <CustomInput
        label="Last Name"
        value={lastName}
        onChangeText={setLastName}
        placeholder="Enter Last Name Here"
        autoComplete="family-name"
      />
      <CustomInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="Enter Email Here"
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
        autoComplete="new-password"
      />
      <CustomInput
        label="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Confirm Password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        onSubmitEditing={registerUser}
      />
      {/* Next to the button, so it is visible on this long form. */}
      {message ? <ErrorMessage>{message}</ErrorMessage> : null}
      <CustomButton
        title={isLoading ? 'Creating account...' : 'Create Account'}
        disabled={isLoading}
        onPress={registerUser}
        style={styles.button}
      />
      <Link href="/login" dismissTo style={formStyles.link}>
        Already have an account? Log in
      </Link>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: 8 },
});
