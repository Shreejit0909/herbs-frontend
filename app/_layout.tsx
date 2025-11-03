import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '../src/store/authStore';
import { Colors } from '../src/constants/theme';
import { useFonts } from 'expo-font';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

function RootLayout() {
  const { loadUser } = useAuthStore();
  const [fontsLoaded] = useFonts({
    // Note: Since we don't have the actual font files, we'll use system fonts for now
    // In production, you would load Poppins, Inter, and Roboto Mono fonts here
  });

  useEffect(() => {
    async function initialize() {
      await loadUser();
      
      if (fontsLoaded) {
        await SplashScreen.hideAsync();
      }
    }
    
    if (fontsLoaded) {
      initialize();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.primary,
        },
        headerTintColor: Colors.white,
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen 
        name="record-collection" 
        options={{ 
          title: 'Record Collection',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }} 
      />
      <Stack.Screen 
        name="collection/[batchId]" 
        options={{ 
          title: 'Collection Details',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }} 
      />
      <Stack.Screen 
        name="traceability/[batchId]" 
        options={{ 
          title: 'Traceability',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }} 
      />
      <Stack.Screen 
        name="onboarding" 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="search-batch" 
        options={{ 
          title: 'Search Batch',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }} 
      />
      <Stack.Screen 
        name="qrcode/[batchId]" 
        options={{ 
          title: 'QR Code',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
        }} 
      />
    </Stack>
  );
}

export default RootLayout;