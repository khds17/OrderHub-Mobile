import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '@/features/auth/use-auth';

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuth((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit() {
    const errs: { email?: string; password?: string } = {};
    if (!email) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email';
    if (!password) errs.password = 'Password is required';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setFormError(null);
    setBusy(true);
    try {
      await login(email, password);
      router.replace('/');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Invalid email or password');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={[styles.input, errors.email ? styles.inputError : null]}
        value={email}
        onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })); }}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        testID="login-email-input"
      />
      {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={[styles.input, errors.password ? styles.inputError : null]}
        value={password}
        onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: undefined })); }}
        secureTextEntry
        testID="login-password-input"
      />
      {errors.password ? <Text style={styles.error}>{errors.password}</Text> : null}
      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <Pressable
        style={[styles.button, busy && { opacity: 0.6 }]}
        onPress={onSubmit}
        disabled={busy}
        testID="login-submit-button"
      >
        <Text style={styles.buttonText}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Text>
      </Pressable>
      <Link href="/register" style={styles.link}>
        Don&apos;t have an account? Register
      </Link>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  label: { marginTop: 12, marginBottom: 6, color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#111',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { marginTop: 20, color: '#3366cc', textAlign: 'center' },
  error: { color: '#c33', fontSize: 12, marginTop: 4 },
  formError: { color: '#c33', fontSize: 14, marginTop: 16, textAlign: 'center' },
  inputError: { borderColor: '#c33' },
});
