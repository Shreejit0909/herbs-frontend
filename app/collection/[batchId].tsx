import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { collectionService } from '../../src/services/collection';
import { Collection } from '../../src/types';
import { format } from 'date-fns';
import * as Clipboard from 'expo-clipboard';

export default function CollectionDetailScreen() {
  const { batchId } = useLocalSearchParams<{ batchId: string }>();
  const router = useRouter();
  const [collection, setCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (batchId) {
      loadCollectionDetail();
    }
  }, [batchId]);

  const loadCollectionDetail = async () => {
    try {
      setLoading(true);
      const data = await collectionService.getCollectionDetail(batchId);
      setCollection(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load collection details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  if (loading || !collection) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Collection Details',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }}
      />
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header Card */}
          <Card style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View style={styles.headerInfo}>
                <Text style={styles.herbName}>{collection.herb.common_name}</Text>
                <Text style={styles.scientificName}>
                  {collection.herb.scientific_name}
                </Text>
              </View>
              <Badge
                text={collection.status}
                variant={collection.status === 'verified' ? 'success' : 'info'}
              />
            </View>

            <TouchableOpacity
              style={styles.batchIdContainer}
              onPress={() => copyToClipboard(collection.batch_id, 'Batch ID')}
            >
              <Text style={styles.batchIdLabel}>Batch ID</Text>
              <View style={styles.batchIdRow}>
                <Text style={styles.batchId}>{collection.batch_id}</Text>
                <Ionicons name="copy-outline" size={20} color={Colors.primary} />
              </View>
            </TouchableOpacity>

            {collection.is_organic && (
              <Badge text="Organic" variant="success" style={styles.organicBadge} />
            )}
          </Card>

          {/* Quick Info */}
          <View style={styles.quickInfo}>
            <Card style={styles.infoCard}>
              <Ionicons name="cube" size={24} color={Colors.primary} />
              <Text style={styles.infoValue}>
                {collection.quantity} {collection.unit}
              </Text>
              <Text style={styles.infoLabel}>Quantity</Text>
            </Card>

            <Card style={styles.infoCard}>
              <Ionicons name="calendar" size={24} color={Colors.secondary} />
              <Text style={styles.infoValue}>
                {format(new Date(collection.harvest_date), 'MMM dd')}
              </Text>
              <Text style={styles.infoLabel}>Harvest Date</Text>
            </Card>

            <Card style={styles.infoCard}>
              <Ionicons name="leaf" size={24} color={Colors.amber} />
              <Text style={styles.infoValue}>{collection.harvest_method}</Text>
              <Text style={styles.infoLabel}>Method</Text>
            </Card>
          </View>

          {/* Location Map */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>📍 Collection Location</Text>
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                provider={PROVIDER_DEFAULT}
                initialRegion={{
                  latitude: collection.location.latitude,
                  longitude: collection.location.longitude,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: collection.location.latitude,
                    longitude: collection.location.longitude,
                  }}
                  title="Collection Point"
                />
              </MapView>
            </View>

            <View style={styles.locationDetails}>
              <View style={styles.locationRow}>
                <Text style={styles.locationLabel}>Coordinates:</Text>
                <TouchableOpacity
                  onPress={() =>
                    copyToClipboard(
                      `${collection.location.latitude}, ${collection.location.longitude}`,
                      'Coordinates'
                    )
                  }
                >
                  <Text style={styles.locationValue}>
                    {collection.location.latitude.toFixed(6)},{' '}
                    {collection.location.longitude.toFixed(6)}
                  </Text>
                </TouchableOpacity>
              </View>

              {collection.location.district && (
                <View style={styles.locationRow}>
                  <Text style={styles.locationLabel}>District:</Text>
                  <Text style={styles.locationValue}>{collection.location.district}</Text>
                </View>
              )}

              {collection.location.state && (
                <View style={styles.locationRow}>
                  <Text style={styles.locationLabel}>State:</Text>
                  <Text style={styles.locationValue}>{collection.location.state}</Text>
                </View>
              )}
            </View>
          </Card>

          {/* Blockchain Verification */}
          {collection.blockchain && (
            <Card style={styles.section}>
              <View style={styles.blockchainHeader}>
                <Ionicons name="shield-checkmark" size={24} color={Colors.secondary} />
                <Text style={styles.sectionTitle}>Blockchain Verified</Text>
              </View>

              <View style={styles.blockchainInfo}>
                <View style={styles.blockchainRow}>
                  <Text style={styles.blockchainLabel}>Transaction Hash:</Text>
                  <TouchableOpacity
                    onPress={() =>
                      copyToClipboard(collection.blockchain!.transaction_hash, 'Transaction Hash')
                    }
                  >
                    <Text style={styles.blockchainValue} numberOfLines={1}>
                      {collection.blockchain.transaction_hash.substring(0, 20)}...
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.blockchainRow}>
                  <Text style={styles.blockchainLabel}>Block Number:</Text>
                  <Text style={styles.blockchainValue}>
                    {collection.blockchain.block_number}
                  </Text>
                </View>

                <View style={styles.blockchainRow}>
                  <Text style={styles.blockchainLabel}>Network:</Text>
                  <Text style={styles.blockchainValue}>{collection.blockchain.network}</Text>
                </View>

                <TouchableOpacity
                  style={styles.viewOnExplorer}
                  onPress={() =>
                    Alert.alert(
                      'View on Polygonscan',
                      `https://mumbai.polygonscan.com/tx/${collection.blockchain!.transaction_hash}`
                    )
                  }
                >
                  <Text style={styles.viewOnExplorerText}>View on Polygonscan</Text>
                  <Ionicons name="open-outline" size={16} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            </Card>
          )}

          {/* IPFS Data */}
          {collection.ipfs && (
            <Card style={styles.section}>
              <View style={styles.blockchainHeader}>
                <Ionicons name="cloud" size={24} color={Colors.indigo} />
                <Text style={styles.sectionTitle}>IPFS Storage</Text>
              </View>

              <View style={styles.blockchainInfo}>
                <View style={styles.blockchainRow}>
                  <Text style={styles.blockchainLabel}>IPFS Hash:</Text>
                  <TouchableOpacity
                    onPress={() => copyToClipboard(collection.ipfs!.ipfs_hash, 'IPFS Hash')}
                  >
                    <Text style={styles.blockchainValue} numberOfLines={1}>
                      {collection.ipfs.ipfs_hash.substring(0, 20)}...
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.viewOnExplorer}
                  onPress={() => Alert.alert('View on IPFS Gateway', collection.ipfs!.gateway_url)}
                >
                  <Text style={styles.viewOnExplorerText}>View on IPFS Gateway</Text>
                  <Ionicons name="open-outline" size={16} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            </Card>
          )}

          {/* Collector Info */}
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Collector Information</Text>
            <View style={styles.collectorInfo}>
              <View style={styles.collectorRow}>
                <Text style={styles.collectorLabel}>Name:</Text>
                <Text style={styles.collectorValue}>{collection.collector.full_name}</Text>
              </View>
              <View style={styles.collectorRow}>
                <Text style={styles.collectorLabel}>Email:</Text>
                <Text style={styles.collectorValue}>{collection.collector.email}</Text>
              </View>
              <View style={styles.collectorRow}>
                <Text style={styles.collectorLabel}>Role:</Text>
                <Badge text={collection.collector.role} variant="primary" size="small" />
              </View>
            </View>
          </Card>

          {/* Notes */}
          {collection.notes && (
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Notes</Text>
              <Text style={styles.notes}>{collection.notes}</Text>
            </Card>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.traceButton}
              onPress={() => router.push(`/traceability/${collection.batch_id}`)}
            >
              <Ionicons name="analytics" size={24} color={Colors.white} />
              <Text style={styles.traceButtonText}>View Full Traceability</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.qrButton}
              onPress={() => router.push(`/qrcode/${collection.batch_id}`)}
            >
              <Ionicons name="qr-code-outline" size={24} color={Colors.white} />
              <Text style={styles.qrButtonText}>View QR Code</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  headerCard: {
    marginBottom: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  herbName: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.gray[900],
  },
  scientificName: {
    fontSize: 16,
    fontStyle: 'italic',
    color: Colors.gray[600],
    marginTop: 4,
  },
  batchIdContainer: {
    backgroundColor: Colors.gray[50],
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  batchIdLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray[600],
    marginBottom: 4,
  },
  batchIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  batchId: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: Colors.gray[900],
  },
  organicBadge: {
    alignSelf: 'flex-start',
  },
  quickInfo: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  infoCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.gray[900],
    marginTop: Spacing.xs,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.gray[600],
    marginTop: 4,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray[900],
    marginBottom: Spacing.md,
  },
  mapContainer: {
    height: 200,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  map: {
    flex: 1,
  },
  locationDetails: {
    gap: Spacing.sm,
  },
  locationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray[600],
  },
  locationValue: {
    fontSize: 14,
    color: Colors.gray[900],
    fontFamily: 'monospace',
  },
  blockchainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  blockchainInfo: {
    backgroundColor: Colors.gray[50],
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  blockchainRow: {
    marginBottom: Spacing.sm,
  },
  blockchainLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray[600],
    marginBottom: 4,
  },
  blockchainValue: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: Colors.gray[900],
  },
  viewOnExplorer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.sm,
  },
  viewOnExplorerText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  collectorInfo: {
    gap: Spacing.sm,
  },
  collectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  collectorLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray[600],
  },
  collectorValue: {
    fontSize: 14,
    color: Colors.gray[900],
  },
  notes: {
    fontSize: 14,
    color: Colors.gray[700],
    lineHeight: 20,
  },
  actionButtons: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  traceButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  traceButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  qrButton: {
    backgroundColor: Colors.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  qrButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});