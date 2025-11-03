import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Colors, Spacing, BorderRadius } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { collectionService } from '../../src/services/collection';
import { TraceabilityData } from '../../src/types';
import { format } from 'date-fns';
import * as Clipboard from 'expo-clipboard';

export default function TraceabilityScreen() {
  const { batchId } = useLocalSearchParams<{ batchId: string }>();
  const [data, setData] = useState<TraceabilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'blockchain'>('overview');

  useEffect(() => {
    if (batchId) {
      loadTraceability();
    }
  }, [batchId]);

  const loadTraceability = async () => {
    try {
      setLoading(true);
      const traceData = await collectionService.getTraceability(batchId);
      setData(traceData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load traceability data');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  if (loading || !data) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  const { collection } = data;

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Traceability',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }}
      />
      <SafeAreaView style={styles.container}>
        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
              Overview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'timeline' && styles.activeTab]}
            onPress={() => setActiveTab('timeline')}
          >
            <Text style={[styles.tabText, activeTab === 'timeline' && styles.activeTabText]}>
              Timeline
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'blockchain' && styles.activeTab]}
            onPress={() => setActiveTab('blockchain')}
          >
            <Text style={[styles.tabText, activeTab === 'blockchain' && styles.activeTabText]}>
              Blockchain
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <>
              <Card style={styles.headerCard}>
                <Text style={styles.herbName}>{collection.herb.common_name}</Text>
                <Text style={styles.scientificName}>{collection.herb.scientific_name}</Text>
                <TouchableOpacity
                  style={styles.batchIdContainer}
                  onPress={() => copyToClipboard(collection.batch_id, 'Batch ID')}
                >
                  <Text style={styles.batchId}>{collection.batch_id}</Text>
                  <Ionicons name="copy-outline" size={16} color={Colors.primary} />
                </TouchableOpacity>
              </Card>

              <View style={styles.metricsGrid}>
                <Card style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: Colors.primary + '20' }]}>
                    <Ionicons name="cube" size={24} color={Colors.primary} />
                  </View>
                  <Text style={styles.metricValue}>
                    {collection.quantity} {collection.unit}
                  </Text>
                  <Text style={styles.metricLabel}>Quantity</Text>
                </Card>

                <Card style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: Colors.success + '20' }]}>
                    <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                  </View>
                  <Text style={styles.metricValue}>{collection.status}</Text>
                  <Text style={styles.metricLabel}>Status</Text>
                </Card>

                <Card style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: Colors.secondary + '20' }]}>
                    <Ionicons name="shield-checkmark" size={24} color={Colors.secondary} />
                  </View>
                  <Text style={styles.metricValue}>
                    {collection.blockchain ? 'Yes' : 'No'}
                  </Text>
                  <Text style={styles.metricLabel}>Verified</Text>
                </Card>

                <Card style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: Colors.amber + '20' }]}>
                    <Ionicons name="star" size={24} color={Colors.amber} />
                  </View>
                  <Text style={styles.metricValue}>
                    {collection.is_organic ? 'Yes' : 'No'}
                  </Text>
                  <Text style={styles.metricLabel}>Organic</Text>
                </Card>
              </View>

              <Card style={styles.section}>
                <Text style={styles.sectionTitle}>Collection Location</Text>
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
              </Card>

              <Card style={styles.section}>
                <Text style={styles.sectionTitle}>Collector</Text>
                <View style={styles.collectorInfo}>
                  <View style={styles.collectorRow}>
                    <Text style={styles.label}>Name:</Text>
                    <Text style={styles.value}>{collection.collector.full_name}</Text>
                  </View>
                  <View style={styles.collectorRow}>
                    <Text style={styles.label}>Role:</Text>
                    <Badge text={collection.collector.role} variant="primary" size="small" />
                  </View>
                </View>
              </Card>
            </>
          )}

          {/* Timeline Tab */}
          {activeTab === 'timeline' && (
            <View style={styles.timeline}>
              {data.timeline.map((event, index) => (
                <View key={index} style={styles.timelineItem}>
                  <View style={styles.timelineMarker}>
                    <View
                      style={[
                        styles.timelineDot,
                        {
                          backgroundColor:
                            event.event_type === 'collection'
                              ? Colors.primary
                              : Colors.secondary,
                        },
                      ]}
                    />
                    {index < data.timeline.length - 1 && <View style={styles.timelineLine} />}
                  </View>

                  <Card style={styles.timelineContent}>
                    <View style={styles.timelineHeader}>
                      <Text style={styles.timelineTitle}>{event.title}</Text>
                      <Text style={styles.timelineDate}>
                        {format(new Date(event.timestamp), 'MMM dd, yyyy')}
                      </Text>
                    </View>
                    <Text style={styles.timelineDescription}>{event.description}</Text>
                    <Text style={styles.timelineActor}>By: {event.actor}</Text>
                    {event.location && (
                      <View style={styles.timelineLocation}>
                        <Ionicons name="location" size={14} color={Colors.gray[500]} />
                        <Text style={styles.timelineLocationText}>
                          {event.location.latitude.toFixed(4)}, {event.location.longitude.toFixed(4)}
                        </Text>
                      </View>
                    )}
                  </Card>
                </View>
              ))}
            </View>
          )}

          {/* Blockchain Tab */}
          {activeTab === 'blockchain' && (
            <>
              {collection.blockchain ? (
                <>
                  <Card style={styles.section}>
                    <View style={styles.verifiedHeader}>
                      <Ionicons name="shield-checkmark" size={40} color={Colors.success} />
                      <Text style={styles.verifiedTitle}>Blockchain Verified</Text>
                      <Text style={styles.verifiedSubtitle}>This collection is verified on the blockchain</Text>
                    </View>
                  </Card>

                  <Card style={styles.section}>
                    <Text style={styles.sectionTitle}>Transaction Details</Text>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Transaction Hash:</Text>
                      <TouchableOpacity
                        onPress={() =>
                          copyToClipboard(collection.blockchain!.transaction_hash, 'Transaction Hash')
                        }
                      >
                        <Text style={styles.dataValue} numberOfLines={1}>
                          {collection.blockchain.transaction_hash.substring(0, 30)}...
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Block Number:</Text>
                      <Text style={styles.dataValue}>{collection.blockchain.block_number}</Text>
                    </View>

                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Contract Address:</Text>
                      <TouchableOpacity
                        onPress={() =>
                          copyToClipboard(collection.blockchain!.contract_address, 'Contract Address')
                        }
                      >
                        <Text style={styles.dataValue} numberOfLines={1}>
                          {collection.blockchain.contract_address}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Network:</Text>
                      <Badge text={collection.blockchain.network} variant="info" />
                    </View>
                  </Card>

                  {collection.ipfs && (
                    <Card style={styles.section}>
                      <Text style={styles.sectionTitle}>IPFS Storage</Text>
                      <View style={styles.dataRow}>
                        <Text style={styles.dataLabel}>IPFS Hash:</Text>
                        <TouchableOpacity
                          onPress={() => copyToClipboard(collection.ipfs!.ipfs_hash, 'IPFS Hash')}
                        >
                          <Text style={styles.dataValue} numberOfLines={1}>
                            {collection.ipfs.ipfs_hash.substring(0, 30)}...
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </Card>
                  )}
                </>
              ) : (
                <Card style={styles.section}>
                  <View style={styles.noVerification}>
                    <Ionicons name="information-circle-outline" size={48} color={Colors.gray[400]} />
                    <Text style={styles.noVerificationText}>
                      No blockchain verification available
                    </Text>
                  </View>
                </Card>
              )}
            </>
          )}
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
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray[200],
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray[600],
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: '600',
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  headerCard: {
    alignItems: 'center',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  herbName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.gray[900],
    textAlign: 'center',
  },
  scientificName: {
    fontSize: 16,
    fontStyle: 'italic',
    color: Colors.gray[600],
    marginTop: 4,
    textAlign: 'center',
  },
  batchIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
    backgroundColor: Colors.gray[50],
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  batchId: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: Colors.gray[900],
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  metricCard: {
    width: '48%',
    alignItems: 'center',
    padding: Spacing.md,
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.gray[900],
  },
  metricLabel: {
    fontSize: 12,
    color: Colors.gray[600],
    marginTop: 2,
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
  },
  map: {
    flex: 1,
  },
  collectorInfo: {
    gap: Spacing.sm,
  },
  collectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray[600],
  },
  value: {
    fontSize: 14,
    color: Colors.gray[900],
  },
  timeline: {
    paddingTop: Spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  timelineMarker: {
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.gray[300],
    marginTop: Spacing.xs,
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray[900],
    flex: 1,
  },
  timelineDate: {
    fontSize: 12,
    color: Colors.gray[500],
  },
  timelineDescription: {
    fontSize: 14,
    color: Colors.gray[700],
    marginBottom: Spacing.xs,
  },
  timelineActor: {
    fontSize: 12,
    color: Colors.gray[600],
    fontStyle: 'italic',
  },
  timelineLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.xs,
  },
  timelineLocationText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: Colors.gray[500],
  },
  verifiedHeader: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  verifiedTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.success,
    marginTop: Spacing.sm,
  },
  verifiedSubtitle: {
    fontSize: 14,
    color: Colors.gray[600],
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  dataRow: {
    marginBottom: Spacing.md,
  },
  dataLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray[600],
    marginBottom: 4,
  },
  dataValue: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: Colors.gray[900],
  },
  noVerification: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  noVerificationText: {
    fontSize: 14,
    color: Colors.gray[600],
    marginTop: Spacing.md,
    textAlign: 'center',
  },
});