import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  StyleSheet,
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../_layout';
import { useRouter } from 'expo-router';
import { User, Camera as CameraIcon, Send, ChevronDown } from 'lucide-react-native';
import {Domain} from "../pages/domain"
export default function EcoNexApp() {
  
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const cameraRef = useRef(null);
  const { user } = useAuth();

  // Sample dropdown options
 const categories = [
  { label: 'Select Category', value: '' },
  { label: 'Organic Waste', value: 'organic_waste' },
  { label: 'Paper Waste', value: 'paper_waste' },
  { label: 'Glass Waste', value: 'glass_waste' },
  { label: 'Metal Waste', value: 'metal_waste' },
  { label: 'Textile Waste', value: 'textile_waste' },
  { label: 'E-Waste', value: 'e_waste' },
  { label: 'Hazardous Waste', value: 'hazardous_waste' },
  { label: 'Sanitary Waste', value: 'sanitary_waste' },

   
  { label: 'Plastic Waste - Can', value: 'plastic_can' },
  { label: 'Plastic Waste - Cover', value: 'plastic_cover' },
  { label: 'Plastic Waste - Packaging', value: 'plastic_packaging' },
  { label: 'Plastic Waste - Cups', value: 'plastic_cups' },
  { label: 'Plastic Waste - Other Types', value: 'plastic_other' },
];

  
  const navigateToProfile = () => {
    router.push('/pages/profile');
  };

  const requestCameraPermission = async () => {
    if (!permission) {
      return;
    }

    if (!permission.granted) {
      const newPermission = await requestPermission();
      if (newPermission.granted) {
        setShowCamera(true);
      } else {
        Alert.alert('Permission Denied', 'Camera access is required to capture images.');
      }
    } else {
      setShowCamera(true);
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        setCapturedImage(photo);
        setShowCamera(false);
      } catch (error) {
        Alert.alert('Error', 'Failed to capture image');
        console.error('Camera error:', error);
      }
    }
  };

 const sendToAPI = async () => {
  if (!capturedImage || !selectedCategory) {
    Alert.alert('Missing Information', 'Please capture an image and select a category.');
    return;
  }

  setIsLoading(true);

  try {
    const formData = new FormData();
    formData.append('image', {
      uri: capturedImage.uri,
      type: 'image/jpeg',
      name: 'captured_image.jpg',
    } as any);
    formData.append('folder', selectedCategory);
    formData.append('username',user.username);
    console.log(formData);
    const response = await fetch(`${Domain}/upload/`, {
      method: 'POST',
      body: formData,
      // Do NOT set Content-Type manually when sending FormData
    });

    const text = await response.text();
    let result: any;

    try {
      result = JSON.parse(text); // Safely parse JSON
    } catch (err) {
      console.error('Response is not JSON:', text);
      Alert.alert('Error', 'Server returned unexpected response.');
      return;
    }

    if (response.ok) {
      Alert.alert('Success', result.message || 'Image and category sent successfully!');
      // Reset form
      setCapturedImage(null);
      setSelectedCategory('');
    } else {
      Alert.alert('Error', result.error || 'Failed to upload.');
    }

  } catch (error) {
    console.error('API Error:', error);
    Alert.alert('Error', 'Failed to send data to API');
  } finally {
    setIsLoading(false);
  }
};


  // Camera permission check
  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.text}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
        >
          <View style={styles.cameraOverlay}>
            <View style={styles.cameraHeader}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCamera(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.cameraFooter}>
              <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>
            </View>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Navigation Bar */}
      

      <View style={styles.navbar}>
          <View style={styles.navLeft}>
            <TouchableOpacity style={styles.userIcon} onPress={navigateToProfile}>
              
                <User size={24} color="#fff" />
              
            </TouchableOpacity>
            <Text style={styles.appName}>EcoNex</Text>
          </View>
        </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Camera Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Capture Waste Item</Text>
          
          
          {capturedImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: capturedImage.uri }} style={styles.capturedImage} />
              <TouchableOpacity
                style={styles.retakeButton}
                onPress={() => setCapturedImage(null)}
              >
                <Text style={styles.retakeText}>Retake Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.cameraButton} onPress={requestCameraPermission}>
              <CameraIcon size={32} color="#4CAF50" />
              <Text style={styles.cameraButtonText}>Open Camera</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Dropdown Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Waste Category</Text>
          
          
          <View style={styles.dropdownContainer}>
            <Picker
              selectedValue={selectedCategory}
              style={styles.picker}
              onValueChange={(itemValue) => setSelectedCategory(itemValue)}
            >
              {categories.map((category, index) => (
                <Picker.Item
                  key={index}
                  label={category.label}
                  value={category.value}
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!capturedImage || !selectedCategory || isLoading) && styles.submitButtonDisabled
          ]}
          onPress={sendToAPI}
          disabled={!capturedImage || !selectedCategory || isLoading}
        >
          <Send size={20} color="#fff" />
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Analyzing...' : 'Analyze & Submit'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  contentContainer: {
    flexGrow: 1,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    margin: 20,
    borderRadius: 8,
  },
  text: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  navbar: {
    backgroundColor: '#2E7D32',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userIconText: {
    fontSize: 20,
    color: '#fff',
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  mainContent: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 25,
    fontWeight: '600',
    color: '#708993',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  cameraButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderStyle: 'dashed',
  },
  cameraIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  cameraButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  imageContainer: {
    alignItems: 'center',
  },
  capturedImage: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    marginBottom: 15,
  },
  retakeButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retakeText: {
    color: '#fff',
    fontWeight: '600',
  },
  dropdownContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection:'row',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
    gap:10
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cameraHeader: {
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  cancelButton: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cancelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraFooter: {
    alignItems: 'center',
    paddingBottom: 50,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
});