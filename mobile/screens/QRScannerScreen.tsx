import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, Button, Card, useTheme } from 'react-native-paper';
import { CameraView, useCameraPermissions, BarCodeScanningResult } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';

interface QRScannerScreenProps {
  navigation: any;
}

export default function QRScannerScreen({ navigation }: QRScannerScreenProps) {
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [scannedData, setScannedData] = useState<string | null>(null);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  const handleBarcodeScanned = ({ type, data }: BarCodeScanningResult) => {
    if (!scanning) return;
    
    setScanning(false);
    setScannedData(data);
    
    // Handle different types of QR codes
    if (data.startsWith('QR_')) {
      // Library book QR code
      handleBookQR(data);
    } else if (data.includes('verify/')) {
      // Certificate verification QR code
      handleCertificateQR(data);
    } else {
      // Generic QR code
      Alert.alert(
        'QR Code Scanned',
        `Data: ${data}`,
        [
          {
            text: 'Scan Again',
            onPress: () => setScanning(true),
            style: 'default'
          },
          {
            text: 'Done',
            onPress: () => navigation.goBack(),
            style: 'cancel'
          }
        ]
      );
    }
  };

  const handleBookQR = (qrCode: string) => {
    Alert.alert(
      'Library Book Found',
      'QR code detected for a library book. Would you like to view book details?',
      [
        {
          text: 'View Details',
          onPress: () => {
            // In a real app, this would fetch book details and navigate to book page
            Alert.alert(
              'Book Details',
              `Book QR Code: ${qrCode}\n\nThis would normally show book information and borrow/return options.`,
              [
                {
                  text: 'Scan Another',
                  onPress: () => setScanning(true)
                },
                {
                  text: 'Done',
                  onPress: () => navigation.goBack()
                }
              ]
            );
          }
        },
        {
          text: 'Scan Again',
          onPress: () => setScanning(true)
        }
      ]
    );
  };

  const handleCertificateQR = (url: string) => {
    Alert.alert(
      'Certificate Verification',
      'QR code detected for certificate verification. Would you like to verify this certificate?',
      [
        {
          text: 'Verify',
          onPress: () => {
            // In a real app, this would open the verification URL
            Alert.alert(
              'Certificate Verified',
              `Verification URL: ${url}\n\nThis would normally verify the certificate authenticity.`,
              [
                {
                  text: 'Scan Another',
                  onPress: () => setScanning(true)
                },
                {
                  text: 'Done',
                  onPress: () => navigation.goBack()
                }
              ]
            );
          }
        },
        {
          text: 'Scan Again',
          onPress: () => setScanning(true)
        }
      ]
    );
  };

  if (!permission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.centerContainer}>
          <Text variant="bodyLarge">Requesting camera permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.centerContainer}>
          <Card style={styles.permissionCard}>
            <Card.Content style={styles.permissionContent}>
              <Text variant="headlineSmall" style={[styles.permissionTitle, { color: theme.colors.onSurface }]}>
                Camera Permission Required
              </Text>
              <Text variant="bodyMedium" style={[styles.permissionText, { color: theme.colors.onSurfaceVariant }]}>
                We need camera access to scan QR codes for library books and certificates.
              </Text>
              <Button 
                mode="contained" 
                onPress={requestPermission}
                style={styles.permissionButton}
                testID="button-grant-permission"
              >
                Grant Permission
              </Button>
            </Card.Content>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanning ? handleBarcodeScanned : undefined}
          barcodeScannerSettings={{
            barcodeTypes: ['qr', 'pdf417'],
          }}
        />
        
        {/* Overlay */}
        <View style={styles.overlay}>
          <View style={styles.topOverlay} />
          <View style={styles.middleRow}>
            <View style={styles.sideOverlay} />
            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <View style={styles.sideOverlay} />
          </View>
          <View style={styles.bottomOverlay}>
            <View style={styles.instructionsContainer}>
              <Text variant="bodyLarge" style={[styles.instructions, { color: theme.colors.onPrimary }]}>
                {scanning ? 'Position QR code within the frame' : 'Processing...'}
              </Text>
              <Text variant="bodySmall" style={[styles.subInstructions, { color: theme.colors.onPrimary }]}>
                Scan library books or certificates
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={[styles.controls, { backgroundColor: theme.colors.surface }]}>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.controlButton}
          testID="button-cancel-scan"
        >
          Cancel
        </Button>
        
        {scannedData && (
          <Button
            mode="contained"
            onPress={() => setScanning(true)}
            style={styles.controlButton}
            testID="button-scan-again"
          >
            Scan Again
          </Button>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionCard: {
    elevation: 4,
    borderRadius: 12,
  },
  permissionContent: {
    alignItems: 'center',
    padding: 24,
  },
  permissionTitle: {
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  permissionText: {
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 20,
  },
  permissionButton: {
    borderRadius: 8,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  middleRow: {
    flexDirection: 'row',
    height: 250,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#FFFFFF',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionsContainer: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  instructions: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subInstructions: {
    textAlign: 'center',
    opacity: 0.8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 16,
  },
  controlButton: {
    flex: 1,
    borderRadius: 8,
  },
});
