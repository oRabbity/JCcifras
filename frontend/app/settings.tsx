import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';

export default function Settings() {
  const router = useRouter();
  const { themeMode, toggleTheme, colors, fontFamily, setFontFamily, getFontStyle } = useTheme();

  const fontOptions: Array<{ value: 'system' | 'serif' | 'monospace'; label: string }> = [
    { value: 'system', label: 'Padrão' },
    { value: 'serif', label: 'Serif' },
    { value: 'monospace', label: 'Monospace' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Configurações</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Theme Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Aparência</Text>
          
          <TouchableOpacity
            style={[styles.settingItem, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={toggleTheme}
          >
            <View style={styles.settingLeft}>
              <Ionicons 
                name={themeMode === 'dark' ? 'moon' : 'sunny'} 
                size={24} 
                color={colors.primary} 
              />
              <View style={styles.settingTextContainer}>
                <Text style={[styles.settingTitle, { color: colors.text }, getFontStyle()]}>
                  Modo Noturno
                </Text>
                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, getFontStyle()]}>
                  {themeMode === 'dark' ? 'Ativado' : 'Desativado'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Font Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Fonte</Text>
          
          {fontOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.settingItem,
                { backgroundColor: colors.card, borderColor: colors.border },
                fontFamily === option.value && { borderColor: colors.primary, borderWidth: 2 }
              ]}
              onPress={() => setFontFamily(option.value)}
            >
              <View style={styles.settingLeft}>
                <Ionicons 
                  name="text" 
                  size={24} 
                  color={fontFamily === option.value ? colors.primary : colors.textSecondary} 
                />
                <View style={styles.settingTextContainer}>
                  <Text 
                    style={[
                      styles.settingTitle, 
                      { color: colors.text },
                      option.value === 'serif' && { fontFamily: 'serif' },
                      option.value === 'monospace' && { fontFamily: 'monospace' },
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text 
                    style={[
                      styles.fontPreview, 
                      { color: colors.textSecondary },
                      option.value === 'serif' && { fontFamily: 'serif' },
                      option.value === 'monospace' && { fontFamily: 'monospace' },
                    ]}
                  >
                    C G Am F
                  </Text>
                </View>
              </View>
              {fontFamily === option.value && (
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Sobre</Text>
          
          <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.logoContainer}>
              <Image 
                source={require('../assets/images/jccifras-logo.png')}
                style={styles.aboutLogo}
                resizeMode="contain"
              />
              <Text style={[styles.appName, { color: colors.text }]}>JCcifras</Text>
              <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Versão 1.0.0</Text>
            </View>
            <Text style={[styles.aboutText, { color: colors.textSecondary }, getFontStyle()]}>
              Aplicativo para criação e visualização de cifras musicais otimizado para tablets.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 16,
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  fontPreview: {
    fontSize: 14,
    marginTop: 4,
  },
  aboutCard: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  aboutLogo: {
    width: 80,
    height: 80,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  appVersion: {
    fontSize: 14,
    marginTop: 4,
  },
  aboutText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
