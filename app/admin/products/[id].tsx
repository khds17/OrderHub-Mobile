import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Product } from '@/contracts';
import { api } from '@/lib/api-client';
import { formatMoney } from '@/lib/format-money';

type Errors = {
  name?: string;
  slug?: string;
  price?: string;
  stock?: string;
};

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.products
      .byIdOrSlug(id)
      .then((r) => {
        const p = r.product;
        setProduct(p);
        setName(p.name);
        setSlug(p.slug);
        setDescription(p.description ?? '');
        setPrice(p.price);
        setStock(String(p.stock));
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function onSubmit() {
    const errs: Errors = {};
    if (!name) errs.name = 'Name is required';
    if (!slug) errs.slug = 'Slug is required';
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errs.slug = 'Lowercase letters, numbers and hyphens only';
    if (!price) errs.price = 'Price is required';
    else if (!/^\d+(\.\d{1,2})?$/.test(price)) errs.price = 'Enter a valid price (e.g. 9.99)';
    if (!stock) errs.stock = 'Stock is required';
    else if (!Number.isInteger(Number(stock)) || Number(stock) < 0) errs.stock = 'Enter a valid stock number';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setFormError(null);
    setBusy(true);
    try {
      await api.products.update(id!, {
        name,
        slug,
        description: description || undefined,
        price,
        stock: Number(stock),
      });
      router.back();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to update product');
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive() {
    if (!product) return;
    setBusy(true);
    setFormError(null);
    try {
      const { product: updated } = await api.products.update(product.id, {
        active: !product.active,
      });
      setProduct(updated);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to update product');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 32 }} />;
  if (!product) return <Text style={{ padding: 20 }}>Product not found.</Text>;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.badge, product.active ? styles.badgeActive : styles.badgeInactive]}>
          <Text style={styles.badgeText}>{product.active ? 'Active' : 'Inactive'}</Text>
        </View>
        <Pressable
          style={[styles.toggleBtn, product.active ? styles.toggleBtnDeactivate : styles.toggleBtnActivate, busy && { opacity: 0.5 }]}
          onPress={toggleActive}
          disabled={busy}
          testID="product-toggle-active"
        >
          <Text style={styles.toggleBtnText}>{product.active ? 'Deactivate' : 'Activate'}</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={[styles.input, errors.name ? styles.inputError : null]}
        value={name}
        onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })); }}
        testID="product-name-input"
      />
      {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

      <Text style={styles.label}>Slug</Text>
      <TextInput
        style={[styles.input, errors.slug ? styles.inputError : null]}
        value={slug}
        onChangeText={(v) => { setSlug(v); setErrors((e) => ({ ...e, slug: undefined })); }}
        autoCapitalize="none"
        testID="product-slug-input"
      />
      {errors.slug ? <Text style={styles.error}>{errors.slug}</Text> : null}

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        testID="product-description-input"
      />

      <Text style={styles.label}>Price</Text>
      <TextInput
        style={[styles.input, errors.price ? styles.inputError : null]}
        value={price}
        onChangeText={(v) => { setPrice(v); setErrors((e) => ({ ...e, price: undefined })); }}
        keyboardType="decimal-pad"
        testID="product-price-input"
      />
      {errors.price ? <Text style={styles.error}>{errors.price}</Text> : null}

      <Text style={styles.label}>Stock</Text>
      <TextInput
        style={[styles.input, errors.stock ? styles.inputError : null]}
        value={stock}
        onChangeText={(v) => { setStock(v); setErrors((e) => ({ ...e, stock: undefined })); }}
        keyboardType="number-pad"
        testID="product-stock-input"
      />
      {errors.stock ? <Text style={styles.error}>{errors.stock}</Text> : null}

      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <Pressable
        style={[styles.button, busy && { opacity: 0.6 }]}
        onPress={onSubmit}
        disabled={busy}
      >
        <Text style={styles.buttonText}>{busy ? 'Saving…' : 'Save changes'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  badgeActive: { backgroundColor: '#d4edda' },
  badgeInactive: { backgroundColor: '#f8d7da' },
  badgeText: { fontSize: 13, fontWeight: '600' },
  toggleBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  toggleBtnActivate: { borderColor: '#2a2', backgroundColor: '#f0fff0' },
  toggleBtnDeactivate: { borderColor: '#c33', backgroundColor: '#fff5f5' },
  toggleBtnText: { fontSize: 13, fontWeight: '500' },
  label: { marginTop: 16, marginBottom: 6, color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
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
