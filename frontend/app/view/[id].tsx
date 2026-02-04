import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface ChordPosition {
  position: number;
  chord: string;
}

interface SongLine {
  text: string;
  chords: ChordPosition[];
}

interface SongContent {
  lines: SongLine[];
}

interface Song {
  id: string;
  title: string;
  artist?: string;
  content: SongContent;
}

export default function SongViewer() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, getFontStyle } = useTheme();
  const [loading, setLoading] = useState(true);
  const [song, setSong] = useState<Song | null>(null);

  useEffect(() => {
    loadSong();
  }, [id]);

  const loadSong = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/songs/${id}`);
      if (response.ok) {
        const data = await response.json();
        setSong(data);
      } else {
        Alert.alert('Erro', 'Música não encontrada');
        router.back();
      }
    } catch (error) {
      console.error('Error loading song:', error);
      Alert.alert('Erro', 'Erro ao carregar música');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const shareSong = async () => {
    if (!song) return;
    
    try {
      const lyricsText = song.content.lines.map(line => line.text).join('\n');
      const message = `🎵 ${song.title}${
        song.artist ? `\n👤 ${song.artist}` : ''
      }\n\n${lyricsText}\n\nCompartilhado via JCcifras`;
      
      await Share.share({
        message,
        title: song.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Carregando música...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!song) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={[styles.headerTitle, { color: colors.text }, getFontStyle()]} numberOfLines={1}>
            {song.title}
          </Text>
          {song.artist && (
            <Text style={[styles.headerArtist, { color: colors.textSecondary }, getFontStyle()]} numberOfLines={1}>
              {song.artist}
            </Text>
          )}
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={shareSong}
            style={styles.headerButton}
          >
            <Ionicons name="share-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push(`/editor/${song.id}`)}
            style={styles.headerButton}
          >
            <Ionicons name="create-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={[styles.lyricsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {song.content.lines.map((line, index) => (
            <View key={index} style={styles.lineContainer}>
              {line.chords.length > 0 && (
                <View style={styles.chordsLine}>
                  <Text style={[styles.chordsText, { color: colors.primary }, getFontStyle()]}>
                    {line.chords.map(c => c.chord).join(' ')}
                  </Text>
                </View>
              )}
              <Text style={[styles.lyricsText, { color: colors.text }, getFontStyle()]}>{line.text || ' '}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Modo de visualização simples. Em breve: visualização otimizada com múltiplas
            colunas e ajuste automático de fonte.
          </Text>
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
  headerInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerArtist: {
    fontSize: 14,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  lyricsContainer: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
  },
  lineContainer: {
    marginBottom: 8,
  },
  chordsLine: {
    marginBottom: 4,
  },
  chordsText: {
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  lyricsText: {
    fontSize: 16,
    lineHeight: 24,
  },
  infoBox: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 16,
    marginTop: 24,
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
    lineHeight: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
});
