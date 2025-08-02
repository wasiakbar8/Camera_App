import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text } from 'react-native';

export default function DetailScreen() {
  const [photos, setPhotos] = useState<Array<{ uri: string }>>([]);

  useEffect(() => {
    const loadPhotos = async () => {
      try {
        const saved = await AsyncStorage.getItem('capturedPhotos');
        if (saved) {
          setPhotos(JSON.parse(saved));
        }
      } catch (err) {
        console.error('Error loading photos:', err);
      }
    };
    loadPhotos();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Saved Photos</Text>
      {photos.length === 0 ? (
        <Text>No photos saved.</Text>
      ) : (
        photos.map((photo, index) => (
          <Image
            key={index}
            source={{ uri: photo.uri }}
            style={styles.image}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center'
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10
  },
  image: {
    width: 300,
    height: 400,
    resizeMode: 'cover',
    marginVertical: 10,
    borderRadius: 10
  }
});
