import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api-client';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ currentPassword?: string; newPassword?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit() {
    const errs: { currentPassword?: string; newPassword?: string } = {};
    if (!currentPassword) errs.currentPassword = 'Current password is required';
    if (!newPassword) errs.newPassword = 'New password is required';
    else if (newPassword.length < 8) errs.newPassword = 'Password must be at least 8 characters';
    else if (newPassword === currentPassword) errs.newPassword = 'New password must differ from current';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setFormError(null);
    setBusy(true);
    try {
      await api.auth.changePassword({ currentPassword, newPassword });
      setSuccess(true);
      setTimeout(() => router.back(), 1500);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Password change failed');
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return (
      <View style={styles.container}>
        <Text style={styles.successText}>Password changed successfully.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Current password</Text>
      <TextInput
        style={[styles.input, errors.currentPassword ? styles.inputError : null]}
        value={currentPassword}
        onChangeText={(v) => { setCurrentPassword(v); setErrors((e) => ({ ...e, currentPassword: undefined })); }}
        secureTextEntry
        testID="change-password-current-input"
      />
      {errors.currentPassword ? <Text style={styles.error}>{errors.currentPassword}</Text> : null}
      <Text style={styles.label}>New password</Text>
      <TextInput
        style={[styles.input, errors.newPassword ? styles.inputError : null]}
        value={newPassword}
        onChangeText={(v) => { setNewPassword(v); setErrors((e) => ({ ...e, newPassword: undefined })); }}
        secureTextEntry
        testID="change-password-new-input"
      />
      {errors.newPassword ? <Text style={styles.error}>{errors.newPassword}</Text> : null}
      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <Pressable
        style={[styles.button, busy && { opacity: 0.6 }]}
        onPress={onSubmit}
        disabled={busy}
      >
        <Text style={styles.buttonText}>{busy ? 'Saving…' : 'Change password'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  label: { marginTop: 16, marginBottom: 6, color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#111',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: '#c33', fontSize: 12, marginTop: 4 },
  inputError: { borderColor: '#c33' },
  formError: { color: '#c33', fontSize: 14, marginTop: 16, textAlign: 'center' },
  successText: { fontSize: 16, color: '#2a2', textAlign: 'center', marginTop: 32 },
});
