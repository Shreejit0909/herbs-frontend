import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '../src/constants/theme';
import { Card } from '../src/components/Card';
import { Button } from '../src/components/Button';
import { collectionService } from '../src/services/collection';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RECENT_SEARCHES_KEY = 'recent_batch_searches';

export default function SearchBatchScreen() {
  const router = useRouter();
  const [batchId, setBatchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  React.useEffect(() => {
    loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  };

  const saveRecentSearch = async (search: string) => {
    try {
      const updated = [search, ...recentSearches.filter((s) => s !== search)].slice(0, 5);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving recent search:', error);
    }
  };

  const handleSearch = async () => {
    if (!batchId.trim()) {
      Alert.alert('Error', 'Please enter a batch ID');
      return;
    }

    setLoading(true);
    try {
      // Try to fetch the collection to verify it exists
      await collectionService.getCollectionDetail(batchId.trim());
      
      // Save to recent searches
      await saveRecentSearch(batchId.trim());
      
      // Navigate to traceability
      router.push(`/traceability/${batchId.trim()}`);
    } catch (error: any) {
      Alert.alert(
        'Not Found',
        error.response?.status === 404
          ? 'Batch ID not found. Please check and try again.'
          : 'Failed to load batch information. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRecentSearch = (search: string) => {
    setBatchId(search);
    handleSearch();
  };

  const handleScanQR = () => {
    router.push('/(tabs)/scan');
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Search Batch',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }}
      />
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Search Bar */}
          <Card style={styles.searchCard}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={24} color={Colors.gray[400]} />
              <TextInput
                style={styles.searchInput}
                placeholder="Enter Batch ID"
                placeholderTextColor={Colors.gray[400]}
                value={batchId}
                onChangeText={setBatchId}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                onSubmitEditing={handleSearch}
              />
              <TouchableOpacity
                style={styles.qrButton}
                onPress={handleScanQR}
              >
                <Ionicons name="scan" size={24} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            <Button
              title={loading ? 'Searching...' : 'Search'}
              onPress={handleSearch}
              loading={loading}
              fullWidth
              style={styles.searchButton}
            />
          </Card>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>
              <View style={styles.recentChips}>
                {recentSearches.map((search, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.recentChip}
                    onPress={() => handleRecentSearch(search)}
                  >
                    <Text style={styles.recentChipText}>{search}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Help Card */}
          <Card style={styles.helpCard}>
            <Ionicons name="information-circle-outline" size={24} color={Colors.info} />
            <Text style={styles.helpTitle}>How to Search</Text>
            <Text style={styles.helpText}>
              • Enter the batch ID from the QR code or collection label{'\n'}
              • Use the QR scanner for faster access{'\n'}
              • Recent searches are saved for quick access
            </Text>
          </Card>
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
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  searchCard: {
    marginBottom: Spacing.lg,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray[50],
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.gray[900],
    paddingVertical: Spacing.sm,
  },
  qrButton: {
    padding: Spacing.xs,
  },
  searchButton: {
    marginTop: 0,
  },
  recentSection: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray[900],
    marginBottom: Spacing.md,
  },
  recentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  recentChip: {
    backgroundColor: Colors.gray[100],
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  recentChipText: {
    fontSize: 14,
    color: Colors.gray[700],
    fontFamily: 'monospace',
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray[900],
    marginBottom: Spacing.xs,
  },
  helpText: {
    fontSize: 14,
    color: Colors.gray[600],
    lineHeight: 20,
  },
});

