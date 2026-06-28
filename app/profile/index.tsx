import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '@/features/auth/use-auth';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>You are not signed in.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Name</Text>
      <Text style={styles.value}>{user.name}{user.surname ? ` ${user.surname}` : ''}</Text>
      <Text style={styles.label}>Email</Text>
      <Text style={styles.value}>{user.email}</Text>
      {user.address ? (
        <>
          <Text style={styles.label}>Address</Text>
          <Text style={styles.value}>{user.address}</Text>
        </>
      ) : null}
      <Text style={styles.label}>Role</Text>
      <Text style={styles.value}>{user.role}</Text>

      <View style={styles.section}>
        <Link href="/profile/edit" asChild>
          <Pressable style={styles.navBtn}>
            <Text style={styles.navBtnText}>Edit profile</Text>
          </Pressable>
        </Link>
        <Link href="/profile/change-password" asChild>
          <Pressable style={styles.navBtn}>
            <Text style={styles.navBtnText}>Change password</Text>
          </Pressable>
        </Link>
        <Link href="/profile/payment-method" asChild>
          <Pressable style={styles.navBtn}>
            <Text style={styles.navBtnText}>Payment method</Text>
          </Pressable>
        </Link>
      </View>

      <Pressable
        style={styles.signOutBtn}
        onPress={async () => {
          await logout();
          router.replace('/');
        }}
      >
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  label: { marginTop: 16, color: '#666', fontSize: 13 },
  value: { fontSize: 16, marginTop: 4 },
  section: { marginTop: 32, gap: 12 },
  navBtn: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: '#fafafa',
  },
  navBtnText: { fontSize: 16, fontWeight: '500' },
  signOutBtn: {
    marginTop: 32,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#c33',
  },
  signOutText: { color: '#c33', fontWeight: '600' },
});
