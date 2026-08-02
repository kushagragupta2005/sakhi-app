import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getRiskLevel } from '../../services/ai';
import { API_URL } from '../../constants/api';

const { width } = Dimensions.get('window');

const C = {
  bg: '#080c12',
  surface: '#0f1520',
  card: 'rgba(255,255,255,0.04)',
  amber: '#f59e0b',
  green: '#10b981',
  red: '#ef4444',
  blue: '#60a5fa',
  text: '#f1f5f9',
  muted: 'rgba(255,255,255,0.45)',
  dim: 'rgba(255,255,255,0.25)',
};

export default function HomeScreen() {
  const [riskLevel, setRiskLevel] = useState(0.12);
  const [time, setTime] = useState('');
  const risk = getRiskLevel(riskLevel);

  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);

  const ActionButton = ({ icon, label, color, onPress }: any) => (
    <TouchableOpacity
      style={[styles.actionButton, { backgroundColor: `${color}12`, borderColor: `${color}30` }]}
      onPress={onPress}
    >
      <View style={[styles.actionIcon, { backgroundColor: `${color}18` }]}>
        <MaterialIcons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <MaterialIcons name="shield" size={20} color={C.amber} />
            <Text style={styles.headerText}>Sakhi Guardian</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: `${risk.color}20`, borderColor: `${risk.color}40` }]}>
            <View style={[styles.statusDot, { backgroundColor: risk.color }]} />
            <Text style={[styles.statusText, { color: risk.color }]}>{risk.label.toUpperCase()}</Text>
          </View>
        </View>

        {/* Risk Card - Simplified without LinearGradient */}
        <View style={[styles.riskCard, { borderColor: `${risk.color}40`, backgroundColor: `${risk.color}10` }]}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.smallLabel}>CURRENT STATUS</Text>
              <Text style={[styles.statusMain, { color: risk.color }]}>{risk.status.toUpperCase()}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.timeText}>{time}</Text>
              <Text style={styles.dateText}>Mon, 27 Apr</Text>
            </View>
          </View>

          <View style={styles.locationBox}>
            <MaterialIcons name="location-on" size={16} color={C.green} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.locationTitle}>AB3 Classes</Text>
              <Text style={styles.locationSubtitle}>0.3 km from home • On usual route</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>QUICK ACTIONS</Text>
        <View style={styles.actionGrid}>
          <ActionButton icon="signal-wifi-4-bar" label="Share Location" color={C.blue} />
          <ActionButton icon="radio" label="Check In" color={C.green} />
          <ActionButton icon="navigation" label="Safe Route" color={C.amber} />
          <ActionButton icon="warning" label="SOS" color={C.red} />
        </View>

        {/* Insight Card */}
        <View style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <MaterialIcons name="bolt" size={14} color={C.amber} />
            <Text style={styles.insightTitle}>SAKHI AI - INSIGHT</Text>
          </View>
          <Text style={styles.insightText}>
            {"You usually leave AB3 by 8:30 PM. You're still on the expected campus route, so I've kept the status quiet."}
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#080c12' },
  scrollContent: { padding: 20, paddingTop: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  headerText: { color: 'white', fontWeight: '800', fontSize: 18, marginLeft: 8 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  statusText: { fontSize: 10, fontWeight: '700' },
  riskCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginBottom: 25
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  smallLabel: { color: C.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  statusMain: { fontSize: 20, fontWeight: '900', marginTop: 4 },
  timeText: { color: 'white', fontSize: 24, fontWeight: '700' },
  dateText: { color: C.muted, fontSize: 12 },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 12,
    borderRadius: 16
  },
  locationTitle: { color: 'white', fontWeight: '700', fontSize: 14 },
  locationSubtitle: { color: C.muted, fontSize: 11, marginTop: 2 },
  sectionTitle: { color: C.dim, fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 15 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 25 },
  actionButton: {
    width: (width - 52) / 2,
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center'
  },
  actionIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  actionLabel: { fontSize: 13, fontWeight: '700' },
  insightCard: {
    backgroundColor: 'rgba(245,158,11,0.05)',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.2)'
  },
  insightHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  insightTitle: { color: C.amber, fontSize: 10, fontWeight: '800', marginLeft: 6 },
  insightText: { color: 'white', fontSize: 14, lineHeight: 22, opacity: 0.9 },
});
