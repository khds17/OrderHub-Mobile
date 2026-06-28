import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import type { PaymentMethod } from '@/contracts';
import { api } from '@/lib/api-client';

export default function PaymentMethodScreen() {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<{ cardNumber?: string; holderName?: string; expiry?: string; cvv?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    api.users.paymentMethod
      .get()
      .then((r) => setPaymentMethod(r.paymentMethod))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    const errs: { cardNumber?: string; holderName?: string; expiry?: string; cvv?: string } = {};
    if (!cardNumber) errs.cardNumber = 'Card number is required';
    if (!holderName) errs.holderName = 'Cardholder name is required';
    if (!expiry) errs.expiry = 'Expiry is required';
    else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) errs.expiry = 'Use MM/YY format';
    if (!cvv) errs.cvv = 'CVV is required';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setFormError(null);
    setBusy(true);
    try {
      const { paymentMethod: saved } = await api.users.paymentMethod.save({
        number: cardNumber.replace(/\s+/g, ''),
        holderName,
        expiry,
        cvv,
      });
      setPaymentMethod(saved);
      setCardNumber('');
      setHolderName('');
      setExpiry('');
      setCvv('');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to save card');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setFormError(null);
    try {
      await api.users.paymentMethod.delete();
      setPaymentMethod(null);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to remove card');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 32 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {paymentMethod ? (
        <View style={styles.card}>
          <Text style={styles.cardHolder}>{paymentMethod.holderName}</Text>
          <Text style={styles.cardNumber}>•••• •••• •••• {paymentMethod.last4}</Text>
          <Text style={styles.cardExpiry}>Expires {paymentMethod.expiry}</Text>
          <Pressable
            style={[styles.removeBtn, busy && { opacity: 0.6 }]}
            onPress={remove}
            disabled={busy}
          >
            <Text style={styles.removeBtnText}>Remove card</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.noCard}>No saved card.</Text>
      )}

      <Text style={styles.sectionTitle}>
        {paymentMethod ? 'Replace card' : 'Add card'}
      </Text>
      <Text style={styles.label}>Card number</Text>
      <TextInput
        style={[styles.input, errors.cardNumber ? styles.inputError : null]}
        value={cardNumber}
        onChangeText={(v) => { setCardNumber(v); setErrors((e) => ({ ...e, cardNumber: undefined })); }}
        keyboardType="number-pad"
        testID="payment-card-number-input"
      />
      {errors.cardNumber ? <Text style={styles.error}>{errors.cardNumber}</Text> : null}
      <Text style={styles.label}>Cardholder name</Text>
      <TextInput
        style={[styles.input, errors.holderName ? styles.inputError : null]}
        value={holderName}
        onChangeText={(v) => { setHolderName(v); setErrors((e) => ({ ...e, holderName: undefined })); }}
        testID="payment-holder-name-input"
      />
      {errors.holderName ? <Text style={styles.error}>{errors.holderName}</Text> : null}
      <Text style={styles.label}>Expiry (MM/YY)</Text>
      <TextInput
        style={[styles.input, errors.expiry ? styles.inputError : null]}
        value={expiry}
        onChangeText={(v) => { setExpiry(v); setErrors((e) => ({ ...e, expiry: undefined })); }}
        testID="payment-expiry-input"
      />
      {errors.expiry ? <Text style={styles.error}>{errors.expiry}</Text> : null}
      <Text style={styles.label}>CVV</Text>
      <TextInput
        style={[styles.input, errors.cvv ? styles.inputError : null]}
        value={cvv}
        onChangeText={(v) => { setCvv(v); setErrors((e) => ({ ...e, cvv: undefined })); }}
        keyboardType="number-pad"
        secureTextEntry
        testID="payment-cvv-input"
      />
      {errors.cvv ? <Text style={styles.error}>{errors.cvv}</Text> : null}
      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <Pressable
        style={[styles.button, busy && { opacity: 0.6 }]}
        onPress={save}
        disabled={busy}
      >
        <Text style={styles.buttonText}>{busy ? 'Saving…' : 'Save card'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  noCard: { color: '#888', marginBottom: 16 },
  card: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#111',
    marginBottom: 24,
  },
  cardHolder: { color: '#fff', fontWeight: '600', marginBottom: 8 },
  cardNumber: { color: '#fff', fontSize: 18, letterSpacing: 2 },
  cardExpiry: { color: '#aaa', marginTop: 4 },
  removeBtn: {
    marginTop: 12,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#c33',
    alignItems: 'center',
  },
  removeBtnText: { color: '#c33', fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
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
});
