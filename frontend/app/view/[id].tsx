import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Carregando música...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!song) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {song.title}
          </Text>
          {song.artist && (
            <Text style={styles.headerArtist} numberOfLines={1}>
              {song.artist}
            </Text>
          )}
        </View>
        <TouchableOpacity
          onPress={() => router.push(`/editor/${song.id}`)}
          style={styles.editButton}
        >
          <Ionicons name="create-outline" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.lyricsContainer}>
          {song.content.lines.map((line, index) => (
            <View key={index} style={styles.lineContainer}>
              {line.chords.length > 0 && (
                <View style={styles.chordsLine}>
                  <Text style={styles.chordsText}>
                    {line.chords.map(c => c.chord).join(' ')}
                  </Text>
                </View>
              )}
              <Text style={styles.lyricsText}>{line.text || ' '}</Text>
            </View>
          ))}
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color="#666" />
          <Text style={styles.infoText}>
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
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
    color: '#333',
  },
  headerArtist: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  editButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  lyricsContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 20,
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
    color: '#2196F3',
    fontFamily: 'monospace',
  },
  lyricsText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 16,
    marginTop: 24,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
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
    color: '#666',
  },
});
