
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../_layout';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Camera as CameraIcon, Send, ChevronDown,MoveLeftIcon } from 'lucide-react-native';
import {Domain} from "./domain"
interface UserStats {
  totalScans: number;
  correctCategories: number;
  ecoPoints: number;
  rank: number;
  badge: string;
  joinDate: string;
}

export default function ProfileScreen() {
  const { user,count,email, logout } = useAuth();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [userStats, setUserStats] = useState<UserStats>({
    totalScans: 0,
    correctCategories: 0,
    ecoPoints: 0,
    rank: 1,
    badge: 'Eco Beginner',
    joinDate: '',
  });
  
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserStats();
    //  Set_users();
  }, [user,count,email]);

  // const Set_users= async()=>{
  //    const storedEmail = await AsyncStorage.getItem('email');
  //   if (storedEmail) setEmail(JSON.parse(storedEmail));
  // }

  const loadUserStats = async () => {
    try {
      setIsLoading(true);
      
      // Get user's stats from storage
      const statsData = await AsyncStorage.getItem(`userStats_${user?.id}`);
      let stats = statsData ? JSON.parse(statsData) : null;

      if (!stats) {
        // Create initial stats for new user
        stats = {
          totalScans: Math.floor(Math.random() * 25) + 5, // Random initial data
          correctCategories: Math.floor(Math.random() * 20) + 3,
          ecoPoints: Math.floor(Math.random() * 500) + 100,
          rank: Math.floor(Math.random() * 100) + 1,
          badge: getBadgeForPoints(Math.floor(Math.random() * 500) + 100),
          joinDate: user?.createdAt || new Date().toISOString(),
        };
        await AsyncStorage.setItem(`userStats_${user?.id}`, JSON.stringify(stats));
      }

      // Calculate rank based on eco points (simulate leaderboard)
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
      
      

      // Simulate other users' points for leaderboard calculation
      const userPointsArray = await Promise.all(
        allUsers.map(async (u: any) => {
          const userData = await AsyncStorage.getItem(`userStats_${u.id}`);
          const userStats = userData ? JSON.parse(userData) : { ecoPoints: Math.floor(Math.random() * 300) + 50 };
          return { id: u.id, points: userStats.ecoPoints };
        })
      );

      // Sort by points and find current user's rank
      userPointsArray.sort((a, b) => b.points - a.points);
      const currentUserRank = userPointsArray.findIndex(u => u.id === user?.id) + 1;
      
      stats.rank = currentUserRank || stats.rank;
      stats.badge = getBadgeForPoints(stats.ecoPoints);

      setUserStats(stats);
    } catch (error) {
      console.error('Error loading user stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getBadgeForPoints = (points: number): string => {
    if (points >= 1000) return 'Eco Master 🏆';
    if (points >= 750) return 'Eco Champion 🥇';
    if (points >= 500) return 'Eco Expert 🌟';
    if (points >= 250) return 'Eco Hero 🦸';
    if (points >= 100) return 'Eco Warrior ⚔️';
    return 'Eco Beginner 🌱';
  };

  const getRankColor = (rank: number): string => {
    if (rank <= 10) return '#FFD700'; // Gold
    if (rank <= 25) return '#C0C0C0'; // Silver
    if (rank <= 50) return '#CD7F32'; // Bronze
    return '#4CAF50'; // Green
  };

  const getRankIcon = (rank: number): string => {
    if (rank === 1) return '👑';
    if (rank <= 3) return '🏆';
    if (rank <= 10) return '🥇';
    if (rank <= 25) return '🥈';
    if (rank <= 50) return '🥉';
    return '🎯';
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsSigningOut(true);
              await logout();
            } catch (error) {
              console.error('Sign out error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
              setIsSigningOut(false);
            }
          },
        },
      ]
    );
  };

  const goBack = () => {
    router.back();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const calculateAccuracy = () => {
    if (userStats.totalScans === 0) return 0;
    return Math.round((userStats.correctCategories / userStats.totalScans) * 100);
  };

  if (!user || isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={goBack}>
            <MoveLeftIcon size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileImageContainer}>
            <View style={styles.defaultProfileImage}>
              <Text style={styles.defaultProfileText}>
                {user.username ? user.username[0].toUpperCase() : user.email[0].toUpperCase()}
              </Text>
            </View>
            <View style={[styles.rankBadge, { backgroundColor: getRankColor(userStats.rank) }]}>
              <Text style={styles.rankIcon}>{getRankIcon(userStats.rank)}</Text>
              <Text style={styles.rankText}>#{userStats.rank}</Text>
            </View>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.username}</Text>
             
            <Text style={styles.userBadge}>{userStats.badge}</Text>
          </View>
        </View>

        

        {/* Leaderboard Position */}
        <View style={styles.leaderboardSection}>
          <Text style={styles.sectionTitle}> Leaderboard Position</Text>
          <View style={styles.leaderboardCard}>
            <View style={styles.positionContainer}>
              <Text style={[styles.positionNumber, { color: getRankColor(userStats.rank) }]}>
                #{userStats.rank}
              </Text>
              <Text style={styles.positionIcon}>{getRankIcon(userStats.rank)}</Text>
            </View>
            <View style={styles.positionInfo}>
              <Text style={styles.positionTitle}>Global Ranking</Text>
              <Text style={styles.positionDescription}>
                {userStats.rank <= 10 
                  ? "You're in the top 10! Amazing work! 🔥"
                  : userStats.rank <= 50 
                  ? "You're doing great! Keep it up! 💪"
                  : "Keep scanning to climb the leaderboard! 🚀"
                }
              </Text>
            </View>
          </View>
        </View>

        

        {/* Account Details */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}> Account Details</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Username</Text>
              <Text style={styles.detailValue}>{user.username}</Text>
            </View>
             
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Member Since</Text>
              <Text style={styles.detailValue}>{formatDate(userStats.joinDate)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Current Badge</Text>
              <Text style={styles.detailValue}>{userStats.badge}</Text>
            </View>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          style={[styles.signOutButton, isSigningOut && styles.signOutButtonDisabled]}
          onPress={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.signOutText}>Sign Out</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.versionText}>EcoNex v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#2E7D32',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 40,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#fff',
    marginBottom: 20,
    position: 'relative',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  defaultProfileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#2E7D32',
  },
  defaultProfileText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  rankBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 15,
    minWidth: 50,
  },
  rankIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  rankText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  userBadge: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  statIcon: {
    fontSize: 20,
  },
  leaderboardSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  leaderboardCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  positionContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  positionNumber: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  positionIcon: {
    fontSize: 24,
    marginTop: 4,
  },
  positionInfo: {
    flex: 1,
  },
  positionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  positionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  achievementsSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  achievementsList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  achievementCompleted: {
    backgroundColor: '#f0f8f0',
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
  },
  achievementCheck: {
    fontSize: 18,
  },
  detailsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 4,
  },
  signOutButton: {
    backgroundColor: '#d32f2f',
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#d32f2f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 20,
  },
  signOutButtonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  signOutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 10,
  },
});