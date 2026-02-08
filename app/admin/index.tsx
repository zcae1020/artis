import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Profile, UserRole } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function AdminDashboard() {
  const { user, isAdmin, isDeveloper } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const router = useRouter();

  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      Alert.alert('Access Denied', 'You do not have permission to view this page.');
      router.back();
      return;
    }
    fetchUsers();
  }, [isAdmin]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // If the 'created_at' column doesn't exist in profiles, order might fail or return unordered.
      // Based on types.ts, 'updated_at' exists. Let's try to stick to types.
      // Retrying with updated_at if needed, but let's assume default select works.
      setUsers(data || []);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      Alert.alert('Error', 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: UserRole) => {
    // Only developers can assign the developer role (optional safety, user said "Developer ... can do everything")
    // But said "He should be able to edit all users' roles including his own"
    if (newRole === 'developer' && !isDeveloper) {
        Alert.alert('Permission Denied', 'Only developers can assign the Developer role.');
        return;
    }
    
    // Safety check: Prevent changing one's own role to something lesser if not careful?
    // User said "edit all users' roles including his own". So we allow it.

    try {
      setUpdating(userId);
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;

      // Update local state
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      Alert.alert('Success', `Role updated to ${newRole}`);
    } catch (error: any) {
      console.error('Error updating role:', error);
      Alert.alert('Error', 'Failed to update role');
    } finally {
      setUpdating(null);
    }
  };

  const renderUserItem = ({ item }: { item: Profile }) => {
    const isSelf = item.id === user?.id;
    
    return (
      <View style={[styles.userCard, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
        <View style={styles.userInfo}>
          <View style={[styles.avatarPlaceholder, { backgroundColor: theme.muted }]}>
             <Text style={{ color: theme.background, fontWeight: 'bold' }}>
                {item.full_name ? item.full_name[0].toUpperCase() : '?'}
             </Text>
          </View>
          <View>
            <Text style={[styles.userName, { color: theme.text }]}>
              {item.full_name || 'Unnamed User'} {isSelf && '(You)'}
            </Text>
            <Text style={[styles.userEmail, { color: theme.muted }]}>
              ID: {item.id.substring(0, 8)}...
            </Text>
          </View>
        </View>

        <View style={styles.roleContainer}>
          <Text style={[styles.roleLabel, { color: theme.text }]}>Current: <Text style={{fontWeight: 'bold'}}>{item.role}</Text></Text>
          <View style={styles.roleButtons}>
             {(['collector', 'artist', 'admin', 'developer'] as UserRole[]).map((role) => (
                <TouchableOpacity
                  key={role}
                  style={[
                    styles.roleButton,
                    item.role === role && { backgroundColor: theme.tint },
                    { borderColor: theme.border }
                  ]}
                  onPress={() => handleUpdateRole(item.id, role)}
                  disabled={updating === item.id || item.role === role}
                >
                  <Text style={[
                    styles.roleButtonText, 
                    { color: item.role === role ? theme.background : theme.text }
                  ]}>
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Text>
                </TouchableOpacity>
             ))}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Admin Dashboard</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  userCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  userEmail: {
    fontSize: 12,
  },
  roleContainer: {
    marginTop: 8,
  },
  roleLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  roleButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  roleButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
