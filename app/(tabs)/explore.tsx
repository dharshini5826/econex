import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../_layout';
import { MoveLeftIcon, RefreshCcw } from 'lucide-react-native';
import {Domain} from "../pages/domain"
interface LeaderboardUser {
  username: string;
  email: string;
  count: number;
  rank: number;
  isCurrentUser?: boolean;
}

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [currentUserData, setCurrentUserData] = useState<LeaderboardUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setIsLoading(true);

       const response = await fetch(`${Domain}/get_users/`);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      let allUsers;
      try {
       allUsers = await response.json();  // parse JSON only if valid
       } catch (err) {
       const text = await response.text(); // fallback: show raw response
       console.error("Invalid JSON response:", text);
       throw new Error("Invalid JSON from server");
      }

      console.log("Users:", allUsers);

      let leaderboard = allUsers.map((u: any) => ({
        username: u.username,
        email: u.email,
        count: u.count || 0,
        isCurrentUser: u.username === user?.username, // match by username
      }));

      leaderboard.sort((a, b) => b.count - a.count); // high count first

      leaderboard = leaderboard.map((u, index) => ({
        ...u,
        rank: index + 1,
      }));

      setLeaderboardData(leaderboard);

      const currentUser = leaderboard.find(u => u.isCurrentUser);
      setCurrentUserData(currentUser || null);

      

    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return '#FFD700';
    if (rank === 2) return '#C0C0C0';
    if (rank === 3) return '#CD7F32';
    if (rank <= 10) return '#4CAF50';
    return '#666';
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '👑';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    if (rank <= 10) return '🏆';
    return '🎯';
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadLeaderboard();
  };

  const goBack = () => {
    router.back();
  };

  const renderLeaderboardItem = (item: LeaderboardUser) => (
    <View 
      key={item.username} 
      style={[
        styles.leaderboardItem,
        item.isCurrentUser && styles.currentUserItem,
        item.rank <= 3 && styles.topThreeItem,
      ]}
    >
      <View style={styles.rankContainer}>
        <Text style={[styles.rankNumber, { color: getRankColor(item.rank) }]}>{item.rank}</Text>
        <Text style={styles.rankIcon}>{getRankIcon(item.rank)}</Text>
      </View>
      <View style={styles.userAvatar}>
        <Text style={styles.avatarText}>{item.username[0].toUpperCase()}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={[styles.username, item.isCurrentUser && styles.currentUsername]}>
          {item.username} {item.isCurrentUser && '(You)'}
        </Text>
        <Text style={styles.statText}>Count: {item.count}</Text>
      </View>
    </View>
  );

  if (isLoading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading leaderboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <MoveLeftIcon size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
          <RefreshCcw size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {currentUserData && (
        <View style={styles.currentUserSection}>
          <Text style={styles.currentUserTitle}>Your Position</Text>
          <Text style={[styles.username, { textAlign: 'center' }]}>
            #{currentUserData.rank} {currentUserData.username} (Count: {currentUserData.count})
          </Text>
        </View>
      )}

      <ScrollView
        style={styles.leaderboardList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {leaderboardData.map(renderLeaderboardItem)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#2E7D32' },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  refreshButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  currentUserSection: { backgroundColor: '#fff', margin: 20, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: '#4CAF50' },
  currentUserTitle: { fontSize: 18, fontWeight: 'bold', color: '#4CAF50', marginBottom: 12, textAlign: 'center' },
  leaderboardList: { flex: 1, paddingHorizontal: 20, marginBottom: 20 },
  leaderboardItem: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderRadius: 12, marginBottom: 10 },
  currentUserItem: { borderWidth: 2, borderColor: '#4CAF50', backgroundColor: '#f0f8f0' },
  topThreeItem: { backgroundColor: '#fff8e1', borderWidth: 1, borderColor: '#FFD700' },
  rankContainer: { width: 50, alignItems: 'center' },
  rankNumber: { fontSize: 20, fontWeight: 'bold' },
  rankIcon: { fontSize: 16, marginTop: 2 },
  userAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  userInfo: { flex: 1 },
  username: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  currentUsername: { color: '#4CAF50' },
  statText: { fontSize: 14, color: '#666' },
});
