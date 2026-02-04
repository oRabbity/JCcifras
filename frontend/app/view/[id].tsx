import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Share,
  Dimensions,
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
  const { colors, getFontStyle, fontSize, setFontSize, getFontSizeValue, twoColumnMode, setTwoColumnMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [song, setSong] = useState<Song | null>(null);
  
  // Auto-scroll states
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2); // pixels per frame
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentScrollY = useRef(0);

  // Font size selector
  const [showFontSizeMenu, setShowFontSizeMenu] = useState(false);

  useEffect(() => {
    loadSong();
    return () => {
      stopAutoScroll();
    };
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

  const startAutoScroll = () => {
    if (scrollIntervalRef.current) return;
    
    setIsAutoScrolling(true);
    scrollIntervalRef.current = setInterval(() => {
      currentScrollY.current += scrollSpeed;
      scrollViewRef.current?.scrollTo({
        y: currentScrollY.current,
        animated: false,
      });
    }, 16); // ~60fps
  };

  const stopAutoScroll = () => {
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }
    setIsAutoScrolling(false);
  };

  const toggleAutoScroll = () => {
    if (isAutoScrolling) {
      stopAutoScroll();
    } else {
      startAutoScroll();
    }
  };

  const adjustScrollSpeed = (delta: number) => {
    const newSpeed = Math.max(0.5, Math.min(10, scrollSpeed + delta));
    setScrollSpeed(newSpeed);
  };

  const handleScroll = (event: any) => {
    currentScrollY.current = event.nativeEvent.contentOffset.y;
  };

  const renderLyrics = () => {
    if (!song) return null;

    const baseFontSize = getFontSizeValue();
    const chordFontSize = baseFontSize - 2;

    if (twoColumnMode) {
      // Split lines into two columns
      const lines = song.content.lines;
      const midPoint = Math.ceil(lines.length / 2);
      const leftColumn = lines.slice(0, midPoint);
      const rightColumn = lines.slice(midPoint);

      return (
        <View style={styles.twoColumnContainer}>
          <View style={styles.column}>
            {leftColumn.map((line, index) => (
              <View key={`left-${index}`} style={styles.lineContainer}>
                {line.chords.length > 0 && (
                  <View style={styles.chordsLine}>
                    <Text style={[styles.chordsText, { color: colors.primary, fontSize: chordFontSize }, getFontStyle()]}>
                      {line.chords.map(c => c.chord).join(' ')}
                    </Text>
                  </View>
                )}
                <Text style={[styles.lyricsText, { color: colors.text, fontSize: baseFontSize }, getFontStyle()]}>
                  {line.text || ' '}
                </Text>
              </View>
            ))}
          </View>
          <View style={[styles.columnDivider, { backgroundColor: colors.border }]} />
          <View style={styles.column}>
            {rightColumn.map((line, index) => (
              <View key={`right-${index}`} style={styles.lineContainer}>
                {line.chords.length > 0 && (
                  <View style={styles.chordsLine}>
                    <Text style={[styles.chordsText, { color: colors.primary, fontSize: chordFontSize }, getFontStyle()]}>
                      {line.chords.map(c => c.chord).join(' ')}
                    </Text>
                  </View>
                )}
                <Text style={[styles.lyricsText, { color: colors.text, fontSize: baseFontSize }, getFontStyle()]}>
                  {line.text || ' '}
                </Text>
              </View>
            ))}
          </View>
        </View>
      );
    }

    // Single column mode
    return song.content.lines.map((line, index) => (
      <View key={index} style={styles.lineContainer}>
        {line.chords.length > 0 && (
          <View style={styles.chordsLine}>
            <Text style={[styles.chordsText, { color: colors.primary, fontSize: chordFontSize }, getFontStyle()]}>
              {line.chords.map(c => c.chord).join(' ')}
            </Text>
          </View>
        )}
        <Text style={[styles.lyricsText, { color: colors.text, fontSize: baseFontSize }, getFontStyle()]}>
          {line.text || ' '}
        </Text>
      </View>
    ));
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
            onPress={() => setTwoColumnMode(!twoColumnMode)}
            style={styles.headerButton}
          >
            <Ionicons 
              name={twoColumnMode ? "square" : "grid"} 
              size={24} 
              color={twoColumnMode ? colors.primary : colors.text} 
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={shareSong}
            style={styles.headerButton}
          >
            <Ionicons name="share-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push(`/editor/${song.id}`)}
            style={styles.headerButton}
          >
            <Ionicons name="create-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Auto-scroll and font controls */}
      <View style={[styles.controlsBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.autoScrollControls}>
          <TouchableOpacity
            onPress={toggleAutoScroll}
            style={[styles.playButton, { backgroundColor: isAutoScrolling ? colors.error : colors.primary }]}
          >
            <Ionicons name={isAutoScrolling ? "pause" : "play"} size={20} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.speedControls}>
            <TouchableOpacity
              onPress={() => adjustScrollSpeed(-0.5)}
              style={[styles.speedButton, { borderColor: colors.border }]}
              disabled={scrollSpeed <= 0.5}
            >
              <Ionicons name="remove" size={16} color={scrollSpeed <= 0.5 ? colors.border : colors.text} />
            </TouchableOpacity>
            <Text style={[styles.speedText, { color: colors.text }]}>
              {scrollSpeed.toFixed(1)}x
            </Text>
            <TouchableOpacity
              onPress={() => adjustScrollSpeed(0.5)}
              style={[styles.speedButton, { borderColor: colors.border }]}
              disabled={scrollSpeed >= 10}
            >
              <Ionicons name="add" size={16} color={scrollSpeed >= 10 ? colors.border : colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setShowFontSizeMenu(!showFontSizeMenu)}
          style={styles.fontSizeButton}
        >
          <Ionicons name="text" size={20} color={colors.text} />
          <Text style={[styles.fontSizeButtonText, { color: colors.text }]}>A</Text>
        </TouchableOpacity>
      </View>

      {showFontSizeMenu && (
        <View style={[styles.fontSizeMenu, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { value: 'small' as const, label: 'Pequeno' },
            { value: 'medium' as const, label: 'Médio' },
            { value: 'large' as const, label: 'Grande' },
            { value: 'xlarge' as const, label: 'Extra Grande' },
          ].map((option) => {
            const { setFontSize: setSize } = useTheme();
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => {
                  setSize(option.value);
                  setShowFontSizeMenu(false);
                }}
                style={[
                  styles.fontSizeOption,
                  fontSize === option.value && { backgroundColor: colors.primary + '20' }
                ]}
              >
                <Text style={[styles.fontSizeOptionText, { color: colors.text }]}>
                  {option.label}
                </Text>
                {fontSize === option.value && (
                  <Ionicons name="checkmark" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <ScrollView
        ref={scrollViewRef}
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <View style={[styles.lyricsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {renderLyrics()}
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
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  autoScrollControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  speedButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
  },
  fontSizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  fontSizeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  fontSizeMenu: {
    position: 'absolute',
    top: 140,
    right: 20,
    borderRadius: 8,
    borderWidth: 1,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fontSizeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    minWidth: 150,
  },
  fontSizeOptionText: {
    fontSize: 14,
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
  twoColumnContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  column: {
    flex: 1,
  },
  columnDivider: {
    width: 1,
  },
  lineContainer: {
    marginBottom: 8,
  },
  chordsLine: {
    marginBottom: 4,
  },
  chordsText: {
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  lyricsText: {
    lineHeight: 24,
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
