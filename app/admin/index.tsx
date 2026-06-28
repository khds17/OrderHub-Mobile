import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Link } from 'expo-router';
import type { Product } from '@/contracts';
import { api } from '@/lib/api-client';
import { formatMoney } from '@/lib/format-money';

export default function AdminScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    api.products
      .listAdmin({ limit: 100 })
      .then((r) => setProducts(r.products))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function toggleActive(product: Product) {
    setTogglingId(product.id);
    try {
      const { product: updated } = await api.products.update(product.id, {
        active: !product.active,
      });
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } finally {
      setTogglingId(null);
    }
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 32 }} />;

  return (
    <View style={styles.container}>
      <Link href="/admin/products/new" asChild>
        <Pressable style={styles.newBtn}>
          <Text style={styles.newBtnText}>+ New product</Text>
        </Pressable>
      </Link>
      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <View style={styles.rowHeader}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={[styles.badge, item.active ? styles.badgeActive : styles.badgeInactive]}>
                  <Text style={styles.badgeText}>{item.active ? 'Active' : 'Inactive'}</Text>
                </View>
              </View>
              <Text style={styles.price}>{formatMoney(item.price)} · Stock: {item.stock}</Text>
            </View>
            <View style={styles.actions}>
              <Pressable
                style={[styles.toggleBtn, item.active ? styles.toggleBtnDeactivate : styles.toggleBtnActivate, togglingId === item.id && { opacity: 0.5 }]}
                onPress={() => toggleActive(item)}
                disabled={togglingId === item.id}
                testID={`admin-toggle-${item.id}`}
              >
                <Text style={styles.toggleBtnText}>{item.active ? 'Deactivate' : 'Activate'}</Text>
              </Pressable>
              <Link href={`/admin/products/${item.id}` as never} asChild>
                <Pressable style={styles.editBtn}>
                  <Text style={styles.editBtnText}>Edit</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No products.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  newBtn: {
    margin: 16,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#111',
    alignItems: 'center',
  },
  newBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  row: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 10,
  },
  rowHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  name: { fontSize: 16, fontWeight: '500', flex: 1 },
  price: { color: '#666', fontSize: 13 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeActive: { backgroundColor: '#d4edda' },
  badgeInactive: { backgroundColor: '#f8d7da' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  toggleBtnActivate: { borderColor: '#2a2', backgroundColor: '#f0fff0' },
  toggleBtnDeactivate: { borderColor: '#c33', backgroundColor: '#fff5f5' },
  toggleBtnText: { fontSize: 13, fontWeight: '500' },
  editBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: '#888' },
  editBtnText: { fontSize: 13, fontWeight: '500' },
  empty: { textAlign: 'center', marginTop: 48, color: '#888' },
});
