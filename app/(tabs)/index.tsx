import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import { useIsFocused } from '@react-navigation/native'; // 👈 fix for black screen
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions
} from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CameraTab() {
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [zoom, setZoom] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState<Array<{ uri: string }>>([]);
  const [permission, requestPermission] = useCameraPermissions();
  const [isBarcode, setIsBarcode] = useState(false);
  const [barcodeResult, setBarcodeResult] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();
  const isFocused = useIsFocused(); // 👈 track focus state

  useEffect(() => {
    loadSavedPhotos();
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const loadSavedPhotos = async () => {
    try {
      const saved = await AsyncStorage.getItem('capturedPhotos');
      if (saved) {
        setCapturedPhotos(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading saved photos:', error);
    }
  };

  const savePhoto = useCallback(async (newPhoto: { uri: string }) => {
    try {
      const updatedPhotos = [newPhoto, ...capturedPhotos];
      await AsyncStorage.setItem('capturedPhotos', JSON.stringify(updatedPhotos));
      setCapturedPhotos(updatedPhotos);
    } catch (error) {
      console.error('Error saving photo:', error);
    }
  }, [capturedPhotos]);

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const handleZoomChange = useCallback((value: number) => {
    setZoom(value);
  }, []);

  const takePicture = useCallback(async () => {
    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 1,
          skipProcessing: true,
        });
        await savePhoto({ uri: photo.uri });
        Alert.alert('Photo Captured!');
      }
    } catch (error) {
      console.error('Error taking picture:', error);
    }
  }, [savePhoto]);

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (!barcodeResult) {
      setBarcodeResult(result.data);
      Alert.alert("Barcode Scanned", result.data);
    }
  };

  return (
    <View style={styles.container}>
      {isFocused && ( // 👈 only render camera when screen is focused
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          zoom={zoom}
          barcodeScannerSettings={{ barcodeTypes: ['qr', 'code128', 'ean13'] }}
          onBarcodeScanned={isBarcode ? handleBarcodeScanned : undefined}
        />
      )}
      <View style={styles.controls}>
        <TouchableOpacity onPress={toggleCameraFacing} style={styles.button}>
          <Text style={styles.buttonText}>Flip</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={takePicture} style={styles.button}>
          <Text style={styles.buttonText}>Capture</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsBarcode(!isBarcode)} style={styles.button}>
          <Text style={styles.buttonText}>{isBarcode ? 'Stop Scan' : 'Scan'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/detail')} style={styles.button}>
          <Text style={styles.buttonText}>View</Text>
        </TouchableOpacity>
      </View>

      <Slider
        style={{ width: '80%', alignSelf: 'center' }}
        minimumValue={0}
        maximumValue={1}
        value={zoom}
        onValueChange={handleZoomChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 5 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    backgroundColor: '#000',
  },
  button: {
    backgroundColor: 'dodgerblue',
    padding: 10,
    borderRadius: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  }
});
