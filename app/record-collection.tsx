import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { Colors, Spacing, BorderRadius } from '../src/constants/theme';
import { Input } from '../src/components/Input';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { collectionService } from '../src/services/collection';
import { Herb } from '../src/types';

export default function RecordCollectionScreen() {
  const router = useRouter();
  const [herbs, setHerbs] = useState<Herb[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [selectedHerb, setSelectedHerb] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);
  const [harvestMethod, setHarvestMethod] = useState('wild');
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  } | null>(null);
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [notes, setNotes] = useState('');
  const [isOrganic, setIsOrganic] = useState(false);
  const [blockchainVerify, setBlockchainVerify] = useState(true);

  useEffect(() => {
    loadHerbs();
    requestLocationPermission();
  }, []);

  const loadHerbs = async () => {
    try {
      const data = await collectionService.getHerbs();
      setHerbs(data);
      if (data.length > 0) {
        setSelectedHerb(data[0].id);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load herbs');
    }
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Location permission is required to record collection points'
        );
      }
    } catch (error) {
      console.error('Permission error:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLoadingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newLocation = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        accuracy: currentLocation.coords.accuracy || undefined,
      };

      setLocation(newLocation);

      // Reverse geocode to get address
      try {
        const geocoded = await Location.reverseGeocodeAsync({
          latitude: newLocation.latitude,
          longitude: newLocation.longitude,
        });

        if (geocoded.length > 0) {
          const place = geocoded[0];
          setAddress(
            `${place.street || ''} ${place.city || ''} ${place.postalCode || ''}`.trim()
          );
          setDistrict(place.city || place.district || '');
          setState(place.region || '');
        }
      } catch (geocodeError) {
        console.error('Geocoding error:', geocodeError);
      }
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'Failed to get current location');
    } finally {
      setLoadingLocation(false);
    }
  };

  const onMapPress = (event: any) => {
    const { coordinate } = event.nativeEvent;
    setLocation({
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
    });
  };

  const validateForm = () => {
    if (!selectedHerb) {
      Alert.alert('Validation Error', 'Please select a herb');
      return false;
    }
    if (!quantity || parseFloat(quantity) <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid quantity');
      return false;
    }
    if (!location) {
      Alert.alert('Validation Error', 'Please select a location');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      const collectionData = {
        herb_id: selectedHerb,
        quantity: parseFloat(quantity),
        unit,
        harvest_date: new Date(harvestDate).toISOString(),
        harvest_method: harvestMethod,
        location: {
          latitude: location!.latitude,
          longitude: location!.longitude,
          address,
          district,
          state,
          accuracy: location!.accuracy,
        },
        notes: notes || undefined,
        photos: [],
        certifications: [],
        is_organic: isOrganic,
        blockchain_verify: blockchainVerify,
      };

      const result = await collectionService.createCollection(collectionData);

      Alert.alert(
        'Success!',
        `Collection recorded successfully!\nBatch ID: ${result.batch_id}`,
        [
          {
            text: 'View Details',
            onPress: () => router.replace(`/collection/${result.batch_id}`),
          },
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to record collection'
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedHerbData = herbs.find((h) => h.id === selectedHerb);

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Record Collection',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }}
      />
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Herb Selection */}
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Herb Selection</Text>
              
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={selectedHerb}
                  onValueChange={setSelectedHerb}
                  style={styles.picker}
                >
                  {herbs.map((herb) => (
                    <Picker.Item
                      key={herb.id}
                      label={`${herb.common_name} (${herb.scientific_name})`}
                      value={herb.id}
                    />
                  ))}
                </Picker>
              </View>

              {selectedHerbData && (
                <View style={styles.herbInfo}>
                  <Text style={styles.herbName}>{selectedHerbData.common_name}</Text>
                  <Text style={styles.herbScientific}>
                    {selectedHerbData.scientific_name}
                  </Text>
                  {selectedHerbData.sanskrit_name && (
                    <Text style={styles.herbSanskrit}>
                      Sanskrit: {selectedHerbData.sanskrit_name}
                    </Text>
                  )}
                  <View style={styles.uses}>
                    {selectedHerbData.medicinal_uses.map((use, index) => (
                      <View key={index} style={styles.useTag}>
                        <Text style={styles.useText}>{use}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </Card>

            {/* Quantity & Details */}
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Quantity & Details</Text>
              
              <View style={styles.row}>
                <View style={styles.flex1}>
                  <Input
                    label="Quantity"
                    placeholder="Enter quantity"
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.unitPicker}>
                  <Text style={styles.label}>Unit</Text>
                  <Picker selectedValue={unit} onValueChange={setUnit}>
                    <Picker.Item label="kg" value="kg" />
                    <Picker.Item label="g" value="g" />
                    <Picker.Item label="lbs" value="lbs" />
                  </Picker>
                </View>
              </View>

              <View style={styles.pickerContainer}>
                <Text style={styles.label}>Harvest Method</Text>
                <Picker
                  selectedValue={harvestMethod}
                  onValueChange={setHarvestMethod}
                >
                  <Picker.Item label="Wild" value="wild" />
                  <Picker.Item label="Cultivated" value="cultivated" />
                  <Picker.Item label="Organic" value="organic" />
                </Picker>
              </View>
            </Card>

            {/* Location (CRITICAL) */}
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>📍 Location (Required)</Text>
              
              <Button
                title={loadingLocation ? 'Getting Location...' : 'Use Current Location'}
                onPress={getCurrentLocation}
                loading={loadingLocation}
                icon={<Ionicons name="locate" size={20} color={Colors.white} />}
                fullWidth
                style={styles.locationButton}
              />

              {location && (
                <>
                  <View style={styles.coordinates}>
                    <Text style={styles.coordinateLabel}>Coordinates:</Text>
                    <Text style={styles.coordinateValue}>
                      {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                    </Text>
                    {location.accuracy && (
                      <Text style={styles.accuracy}>
                        Accuracy: ±{location.accuracy.toFixed(0)}m
                      </Text>
                    )}
                  </View>

                  <View style={styles.mapContainer}>
                    <MapView
                      style={styles.map}
                      provider={PROVIDER_DEFAULT}
                      initialRegion={{
                        latitude: location.latitude,
                        longitude: location.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                      }}
                      region={{
                        latitude: location.latitude,
                        longitude: location.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                      }}
                      onPress={onMapPress}
                    >
                      <Marker
                        coordinate={location}
                        title="Collection Point"
                        draggable
                        onDragEnd={(e) => {
                          setLocation({
                            latitude: e.nativeEvent.coordinate.latitude,
                            longitude: e.nativeEvent.coordinate.longitude,
                          });
                        }}
                      />
                    </MapView>
                  </View>

                  <Input
                    label="Address (Optional)"
                    placeholder="Enter address"
                    value={address}
                    onChangeText={setAddress}
                  />

                  <View style={styles.row}>
                    <View style={styles.flex1}>
                      <Input
                        label="District"
                        placeholder="District"
                        value={district}
                        onChangeText={setDistrict}
                      />
                    </View>
                    <View style={styles.flex1}>
                      <Input
                        label="State"
                        placeholder="State"
                        value={state}
                        onChangeText={setState}
                      />
                    </View>
                  </View>
                </>
              )}
            </Card>

            {/* Additional Info */}
            <Card style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Information</Text>
              
              <Input
                label="Notes (Optional)"
                placeholder="Add any notes..."
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
              />

              <View style={styles.switchRow}>
                <View style={styles.switchInfo}>
                  <Ionicons name="star" size={20} color={Colors.amber} />
                  <Text style={styles.switchLabel}>Organic Collection</Text>
                </View>
                <Switch
                  value={isOrganic}
                  onValueChange={setIsOrganic}
                  trackColor={{ true: Colors.primary, false: Colors.gray[300] }}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={styles.switchInfo}>
                  <Ionicons name="shield-checkmark" size={20} color={Colors.secondary} />
                  <Text style={styles.switchLabel}>Blockchain Verification</Text>
                </View>
                <Switch
                  value={blockchainVerify}
                  onValueChange={setBlockchainVerify}
                  trackColor={{ true: Colors.primary, false: Colors.gray[300] }}
                />
              </View>
            </Card>

            <Button
              title="Record Collection"
              onPress={handleSubmit}
              loading={loading}
              fullWidth
              style={styles.submitButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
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
  pickerContainer: {
    marginBottom: Spacing.md,
  },
  picker: {
    backgroundColor: Colors.gray[50],
    borderRadius: BorderRadius.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray[700],
    marginBottom: Spacing.xs,
  },
  herbInfo: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.gray[50],
    borderRadius: BorderRadius.sm,
  },
  herbName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray[900],
  },
  herbScientific: {
    fontSize: 14,
    fontStyle: 'italic',
    color: Colors.gray[600],
    marginTop: 2,
  },
  herbSanskrit: {
    fontSize: 12,
    color: Colors.gray[500],
    marginTop: 4,
  },
  uses: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  useTag: {
    backgroundColor: Colors.primary + '20',
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: 12,
  },
  useText: {
    fontSize: 12,
    color: Colors.primary,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  flex1: {
    flex: 1,
  },
  unitPicker: {
    width: 100,
  },
  locationButton: {
    marginBottom: Spacing.md,
  },
  coordinates: {
    backgroundColor: Colors.gray[50],
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  coordinateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray[600],
    marginBottom: 4,
  },
  coordinateValue: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: Colors.gray[900],
  },
  accuracy: {
    fontSize: 12,
    color: Colors.success,
    marginTop: 4,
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.gray[100],
  },
  switchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  switchLabel: {
    fontSize: 16,
    color: Colors.gray[900],
  },
  submitButton: {
    marginTop: Spacing.md,
  },
});
