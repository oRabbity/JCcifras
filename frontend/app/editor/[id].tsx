import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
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

export default function SongEditor() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, getFontStyle } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [song, setSong] = useState<Song | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [lyricsText, setLyricsText] = useState('');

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
        setTitle(data.title);
        setArtist(data.artist || '');
        
        // Convert song content to plain text
        const text = data.content.lines.map((line: SongLine) => line.text).join('\n');
        setLyricsText(text);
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

  const saveSong = async () => {
    if (!title.trim()) {
      Alert.alert('Atenção', 'O título da música não pode estar vazio');
      return;
    }

    try {
      setSaving(true);
      
      // Convert plain text to song structure
      const lines: SongLine[] = lyricsText.split('\n').map(text => ({
        text,
        chords: [],
      }));

      const response = await fetch(`${BACKEND_URL}/api/songs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          artist: artist.trim(),
          content: { lines },
        }),
      });

      if (response.ok) {
        Alert.alert('Sucesso', 'Música salva com sucesso!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Erro', 'Não foi possível salvar a música');
      }
    } catch (error) {
      console.error('Error saving song:', error);
      Alert.alert('Erro', 'Erro ao salvar música');
    } finally {
      setSaving(false);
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Editar Música</Text>
          <TouchableOpacity
            onPress={saveSong}
            style={[styles.saveButton, { backgroundColor: saving ? colors.border : '#4CAF50' }]}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="checkmark" size={24} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Título da Música</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }, getFontStyle()]}
              value={title}
              onChangeText={setTitle}
              placeholder="Digite o título..."
              placeholderTextColor={colors.placeholder}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Artista</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }, getFontStyle()]}
              value={artist}
              onChangeText={setArtist}
              placeholder="Digite o nome do artista..."
              placeholderTextColor={colors.placeholder}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Letra da Música</Text>
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              Digite a letra da música. Na próxima versão, você poderá adicionar cifras
              acima das palavras.
            </Text>
            <TextInput
              style={[styles.input, styles.lyricsInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }, getFontStyle()]}
              value={lyricsText}
              onChangeText={setLyricsText}
              placeholder="Digite a letra da música..."
              placeholderTextColor={colors.placeholder}
              multiline
              textAlignVertical="top"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  input: {
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  lyricsInput: {
    minHeight: 300,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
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
