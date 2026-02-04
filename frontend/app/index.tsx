import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  Share,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface Song {
  id: string;
  title: string;
  artist?: string;
  created_at: string;
  updated_at: string;
}

export default function SongLibrary() {
  const router = useRouter();
  const { colors, getFontStyle } = useTheme();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadSongs();
  }, []);

  const loadSongs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/songs`);
      if (response.ok) {
        const data = await response.json();
        setSongs(data);
      } else {
        Alert.alert('Erro', 'Não foi possível carregar as músicas');
      }
    } catch (error) {
      console.error('Error loading songs:', error);
      Alert.alert('Erro', 'Erro ao carregar músicas');
    } finally {
      setLoading(false);
    }
  };

  const createNewSong = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Nova Música',
          artist: '',
          content: { lines: [] },
        }),
      });

      if (response.ok) {
        const newSong = await response.json();
        router.push(`/editor/${newSong.id}`);
      } else {
        Alert.alert('Erro', 'Não foi possível criar a música');
      }
    } catch (error) {
      console.error('Error creating song:', error);
      Alert.alert('Erro', 'Erro ao criar música');
    }
  };

  const confirmDelete = (id: string, title: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Realmente deseja apagar "${title}"?`,
      [
        { 
          text: 'Cancelar', 
          style: 'cancel' 
        },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => deleteSong(id),
        },
      ]
    );
  };

  const deleteSong = async (id: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/songs/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await loadSongs();
      } else {
        Alert.alert('Erro', 'Não foi possível apagar a música');
      }
    } catch (error) {
      console.error('Error deleting song:', error);
      Alert.alert('Erro', 'Erro ao apagar música');
    }
  };

  const shareSong = async (song: Song) => {
    try {
      const message = `🎵 ${song.title}${song.artist ? `\n👤 ${song.artist}` : ''}\n\nCompartilhado via JCcifras`;
      
      await Share.share({
        message,
        title: song.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const filteredSongs = songs.filter(
    (song) =>
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (song.artist && song.artist.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderSongItem = ({ item }: { item: Song }) => (
    <TouchableOpacity
      style={[styles.songCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/view/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.songCardContent}>
        <View style={styles.songInfo}>
          <Text style={[styles.songTitle, { color: colors.text }, getFontStyle()]} numberOfLines={1}>
            {item.title}
          </Text>
          {item.artist && (
            <Text style={[styles.songArtist, { color: colors.textSecondary }, getFontStyle()]} numberOfLines={1}>
              {item.artist}
            </Text>
          )}
        </View>
        <View style={styles.songActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              shareSong(item);
            }}
          >
            <Ionicons name="share-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              router.push(`/editor/${item.id}`);
            }}
          >
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              confirmDelete(item.id, item.title);
            }}
          >
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Carregando músicas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <Image 
            source={require('../assets/images/jccifras-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={[styles.headerTitle, { color: colors.text }]}>JCcifras</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.settingsButton} 
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings-outline" size={26} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={createNewSong}>
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.placeholder} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Buscar músicas ou artistas..."
          placeholderTextColor={colors.placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {filteredSongs.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="musical-notes-outline" size={64} color={colors.border} />
          <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
            {searchQuery ? 'Nenhuma música encontrada' : 'Nenhuma música ainda'}
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: colors.placeholder }]}>
            {searchQuery
              ? 'Tente buscar por outro termo'
              : 'Toque no botão + para criar sua primeira cifra'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredSongs}
          renderItem={renderSongItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsButton: {
    padding: 4,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  listContent: {
    padding: 16,
  },
  songCard: {
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  songCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  songInfo: {
    flex: 1,
    marginRight: 12,
  },
  songTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  songArtist: {
    fontSize: 14,
  },
  songActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    padding: 8,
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
