import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

const MOCK_PHOTOS = [
  { id: 'healthy', emoji: '🍃', label: 'Healthy Leaf' },
  { id: 'rust', emoji: '🍂', label: 'Rust Spot Fungal' },
  { id: 'mildew', emoji: '❄️', label: 'Powdery Mildew' },
  { id: 'yellowing', emoji: '🍁', label: 'Yellow Wilted' }
];

const DiseaseScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { diagnosePlant } = usePlants();
  
  const [selectedPhoto, setSelectedPhoto] = useState('healthy');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState('');
  const [report, setReport] = useState(null);

  const handleScan = () => {
    setIsScanning(true);
    setReport(null);
    setScanProgress('Initializing neural analyzer...');

    setTimeout(() => {
      setScanProgress('Detecting chlorophyll concentration...');
      
      setTimeout(() => {
        setScanProgress('Identifying lesion boundaries...');

        setTimeout(() => {
          const result = diagnosePlant(selectedPhoto);
          setReport(result);
          setIsScanning(false);
          setScanProgress('');
        }, 600);
      }, 500);
    }, 400);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>AI Leaf Diagnosis</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            Choose a mock specimen below to simulate our computer-vision disease scanner.
          </Text>
        </View>

        {/* Specimen selector grid */}
        <View style={styles.grid}>
          {MOCK_PHOTOS.map(photo => (
            <TouchableOpacity
              key={photo.id}
              style={[
                styles.specimenCard,
                { 
                  backgroundColor: colors.card,
                  borderColor: selectedPhoto === photo.id ? colors.primary : colors.border
                }
              ]}
              onPress={() => {
                setSelectedPhoto(photo.id);
                setReport(null); // clear old report on switch
              }}
            >
              <Text style={styles.specimenEmoji}>{photo.emoji}</Text>
              <Text style={[styles.specimenLabel, { color: colors.textPrimary }]}>{photo.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Live Preview Panel */}
        <View style={[styles.previewPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.panelTitle, { color: colors.textSecondary }]}>Specimen Scanner Preview</Text>
          
          <View style={[styles.viewfinder, { borderColor: colors.primary }]}>
            <Text style={styles.viewfinderEmoji}>
              {MOCK_PHOTOS.find(p => p.id === selectedPhoto)?.emoji}
            </Text>
            
            {/* Camera grid overlays */}
            <View style={[styles.corner, styles.topRight, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.topLeft, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.bottomRight, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.bottomLeft, { borderColor: colors.primary }]} />
          </View>

          {isScanning ? (
            <View style={styles.scanningOverlay}>
              <ActivityIndicator size="small" color={colors.primary} style={{ marginBottom: 8 }} />
              <Text style={[styles.scanningText, { color: colors.primary }]}>{scanProgress}</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.scanBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
              onPress={handleScan}
            >
              <Feather name="search" size={16} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.scanBtnText}>Analyze Leaf Specimen</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Diagnostic Report Display */}
        {report && (
          <View style={[styles.reportCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.reportHeader}>
              <Feather name="shield" size={20} color={selectedPhoto === 'healthy' ? colors.primary : colors.expense} style={{ marginRight: 8 }} />
              <Text style={[styles.reportTitleText, { color: colors.textPrimary }]}>Diagnostic Report</Text>
            </View>

            <View style={[styles.reportRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.reportLabel, { color: colors.textSecondary }]}>Diagnosis:</Text>
              <Text style={[
                styles.reportVal, 
                { color: selectedPhoto === 'healthy' ? colors.primary : colors.expense, fontWeight: '800' }
              ]}>
                {report.name}
              </Text>
            </View>

            <View style={[styles.reportRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.reportLabel, { color: colors.textSecondary }]}>Confidence:</Text>
              <Text style={[styles.reportVal, { color: colors.textPrimary, fontWeight: '800' }]}>
                {report.confidence}% Match
              </Text>
            </View>

            <View style={styles.reportBlock}>
              <Text style={[styles.reportBlockLabel, { color: colors.textSecondary }]}>Analysis Summary:</Text>
              <Text style={[styles.reportBlockText, { color: colors.textPrimary }]}>{report.description}</Text>
            </View>

            <View style={styles.reportBlock}>
              <Text style={[styles.reportBlockLabel, { color: colors.textSecondary }]}>Identified Symptoms:</Text>
              <Text style={[styles.reportBlockText, { color: colors.textPrimary }]}>{report.symptoms}</Text>
            </View>

            <View style={styles.reportBlock}>
              <Text style={[styles.reportBlockLabel, { color: colors.textSecondary }]}>Primary Causes:</Text>
              <Text style={[styles.reportBlockText, { color: colors.textPrimary }]}>{report.causes}</Text>
            </View>

            <View style={[styles.reportBlock, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Text style={[styles.reportBlockLabel, { color: colors.primary, fontWeight: '800' }]}>Recommended Cure:</Text>
              <Text style={[styles.reportBlockText, { color: colors.textPrimary, lineHeight: 18 }]}>{report.treatment}</Text>
            </View>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 6,
  },
  headerSub: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '550',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  specimenCard: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 4,
    elevation: 1,
  },
  specimenEmoji: {
    fontSize: 30,
    marginBottom: 4,
  },
  specimenLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  previewPanel: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  panelTitle: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  viewfinder: {
    width: 140,
    height: 140,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  viewfinderEmoji: {
    fontSize: 64,
  },
  corner: {
    width: 16,
    height: 16,
    position: 'absolute',
    borderWidth: 3,
  },
  topRight: {
    top: -3,
    right: -3,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  topLeft: {
    top: -3,
    left: -3,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  bottomRight: {
    bottom: -3,
    right: -3,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  bottomLeft: {
    bottom: -3,
    left: -3,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  scanBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  scanBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  scanningOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
  },
  scanningText: {
    fontSize: 11,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  reportCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 30,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  reportTitleText: {
    fontSize: 15,
    fontWeight: '900',
  },
  reportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  reportLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  reportVal: {
    fontSize: 12,
  },
  reportBlock: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  reportBlockLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  reportBlockText: {
    fontSize: 12,
    fontWeight: '550',
    lineHeight: 16,
  },
});

export default DiseaseScreen;
