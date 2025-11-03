import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/authStore';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { collectionService } from '../../src/services/collection';
import { CollectionListItem } from '../../src/types';
import { format } from 'date-fns';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [collections, setCollections] = useState<CollectionListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      setLoading(true);
      const data = await collectionService.getMyCollections();
      setCollections(data.slice(0, 5)); // Show only 5 recent
    } catch (error) {
      console.error('Error loading collections:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCollections();
    setRefreshing(false);
  };

  const stats = {
    total: collections.length,
    organic: collections.filter((c) => c.is_organic).length,
    verified: collections.filter((c) => c.status === 'verified').length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.full_name}!</Text>
            <Badge text={user?.role || 'User'} variant="primary" size="small" />
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color={Colors.gray[700]} />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statsContainer}
        >
          <Card style={[styles.statCard, { backgroundColor: Colors.primary }]}>
            <Ionicons name="leaf" size={32} color={Colors.white} />
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Collections</Text>
          </Card>

          <Card style={[styles.statCard, { backgroundColor: Colors.secondary }]}>
            <Ionicons name="checkmark-done" size={32} color={Colors.white} />
            <Text style={styles.statValue}>{stats.verified}</Text>
            <Text style={styles.statLabel}>Verified</Text>
          </Card>

          <Card style={[styles.statCard, { backgroundColor: Colors.amber }]}>
            <Ionicons name="star" size={32} color={Colors.white} />
            <Text style={styles.statValue}>{stats.organic}</Text>
            <Text style={styles.statLabel}>Organic</Text>
          </Card>
        </ScrollView>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: Colors.primary }]}
              onPress={() => router.push('/record-collection')}
            >
              <Ionicons name="add-circle" size={40} color={Colors.white} />
              <Text style={styles.actionText}>Record Collection</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: Colors.secondary }]}
              onPress={() => router.push('/(tabs)/scan')}
            >
              <Ionicons name="scan" size={40} color={Colors.white} />
              <Text style={styles.actionText}>Scan QR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: Colors.indigo }]}
              onPress={() => router.push('/search-batch')}
            >
              <Ionicons name="search" size={40} color={Colors.white} />
              <Text style={styles.actionText}>Search Batch</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: Colors.amber }]}
              onPress={() => router.push('/(tabs)/collections')}
            >
              <Ionicons name="leaf" size={40} color={Colors.white} />
              <Text style={styles.actionText}>My Collections</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Collections */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Collections</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/collections')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {collections.length === 0 ? (
            <Card style={styles.emptyState}>
              <Ionicons name="leaf-outline" size={48} color={Colors.gray[400]} />
              <Text style={styles.emptyText}>No collections yet</Text>
              <Text style={styles.emptySubtext}>Start by recording your first collection</Text>
            </Card>
          ) : (
            collections.map((collection) => (
              <TouchableOpacity
                key={collection.id}
                onPress={() => router.push(`/collection/${collection.batch_id}`)}
              >
                <Card style={styles.collectionCard}>
                  <View style={styles.collectionHeader}>
                    <View style={styles.collectionInfo}>
                      <Text style={styles.collectionName}>{collection.herb_name}</Text>
                      <Text style={styles.collectionScientific}>
                        {collection.herb_scientific_name}
                      </Text>
                    </View>
                    <Badge
                      text={collection.status}
                      variant={collection.status === 'verified' ? 'success' : 'info'}
                    />
                  </View>

                  <View style={styles.collectionDetails}>
                    <View style={styles.collectionDetailRow}>
                      <Ionicons name="calendar-outline" size={16} color={Colors.gray[600]} />
                      <Text style={styles.collectionDetailText}>
                        {format(new Date(collection.harvest_date), 'MMM dd, yyyy')}
                      </Text>
                    </View>

                    <View style={styles.collectionDetailRow}>
                      <Ionicons name="location-outline" size={16} color={Colors.gray[600]} />
                      <Text style={styles.collectionDetailText}>
                        {collection.location.district || 'Location'}
                      </Text>
                    </View>

                    <View style={styles.collectionDetailRow}>
                      <Ionicons name="cube-outline" size={16} color={Colors.gray[600]} />
                      <Text style={styles.collectionDetailText}>
                        {collection.quantity} {collection.unit}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.collectionFooter}>
                    <Text style={styles.batchId}>Batch: {collection.batch_id}</Text>
                    {collection.is_organic && (
                      <Badge text="Organic" variant="success" size="small" />
                    )}
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.gray[900],
    marginBottom: Spacing.xs,
  },
  notificationButton: {
    padding: Spacing.sm,
  },
  statsContainer: {
    paddingLeft: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  statCard: {
    width: 140,
    marginRight: Spacing.md,
    alignItems: 'center',
    padding: Spacing.lg,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.white,
    marginTop: Spacing.sm,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.white,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  section: {
    padding: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray[900],
  },
  seeAll: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionCard: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.md,
  },
  actionText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray[700],
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.gray[500],
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  collectionCard: {
    marginBottom: Spacing.md,
  },
  collectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  collectionInfo: {
    flex: 1,
  },
  collectionName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray[900],
    marginBottom: 2,
  },
  collectionScientific: {
    fontSize: 14,
    fontStyle: 'italic',
    color: Colors.gray[600],
  },
  collectionDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginVertical: Spacing.sm,
  },
  collectionDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  collectionDetailText: {
    fontSize: 14,
    color: Colors.gray[600],
  },
  collectionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.gray[100],
  },
  batchId: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: Colors.gray[500],
  },
});