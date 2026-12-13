
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { saveFavourite } from "../../../db/favourites";
import { useMuseumSearch } from "../../hooks/useMuseumSearch";
import { useSettings } from "../../hooks/useSettings";

export default function ExploreScreen() {
  const [query, setQuery] = useState("");
  const [selectedArtwork, setSelectedArtwork] =
    useState<(typeof items)[number] | null>(null);

  const [loadedImages, setLoadedImages] = useState<number[]>([]);
  const [modalImageLoaded, setModalImageLoaded] = useState(false);

  const { highContrast, dataSaver, loadingSettings } = useSettings();

  const {
    items,
    loading,
    error,
    total,
    search,
    loadMore,
    hasMore,
  } = useMuseumSearch();

  function handleSearch() {
    if (!query.trim()) return;
    search(query.trim());
    setLoadedImages([]);
  }

  function handleLoadImage(id: number) {
    setLoadedImages((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  }

  async function handleSaveFavourite() {
    if (!selectedArtwork) return;

    try {
      await saveFavourite(selectedArtwork);
      Alert.alert("Success", "Artwork saved to your favourites!");
    } catch {
      Alert.alert("Error", "Could not save this artwork.");
    }
  }

  return (
    <View
      style={[
        styles.container,
        highContrast && styles.highContrastContainer,
      ]}
    >
      <Text style={[styles.title, highContrast && styles.highContrastText]}>
        Explore Artworks
      </Text>

      <Text
        style={[
          styles.description,
          highContrast && styles.highContrastText,
        ]}
      >
        Discover beautiful artworks from the Cleveland Museum of Art.
      </Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={[
            styles.input,
            highContrast && styles.highContrastInput,
          ]}
          placeholder="Search paintings, artists..."
          placeholderTextColor={highContrast ? "#FFFFFF" : "#777777"}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />

        {query.length > 0 && (
          <Pressable
            style={styles.clearButton}
            onPress={() => setQuery("")}
            accessibilityLabel="Clear search"
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </Pressable>
        )}
      </View>

      <Pressable
        style={styles.searchButton}
        onPress={handleSearch}
        disabled={!query.trim() || loading}
      >
        <Text style={styles.searchButtonText}>Search Artworks</Text>
      </Pressable>

      {loading && <ActivityIndicator size="large" color="#A65D3F" />}

      {error && (
        <Text style={styles.error}>{error}</Text>
      )}

      {!loading && !error && items.length === 0 && query.trim() !== "" && (
        <Text style={styles.emptyText}>
          No artworks found. Try another search.
        </Text>
      )}

      {!loading && total > 0 && (
        <Text
          style={[
            styles.resultText,
            highContrast && styles.highContrastText,
          ]}
        >
          {total} artworks found
        </Text>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const imageLoaded =
            !dataSaver || loadedImages.includes(item.id);

          return (
            <Pressable
              style={[
                styles.artwork,
                highContrast && styles.highContrastCard,
              ]}
              onPress={() => {
                setSelectedArtwork(item);
                setModalImageLoaded(false);
              }}
            >
              {item.imageUrl && imageLoaded ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.image}
                  accessibilityLabel={`Artwork: ${item.title}`}
                />
              ) : (
                <Pressable
                  style={styles.placeholder}
                  onPress={() => {
                    if (item.imageUrl) {
                      handleLoadImage(item.id);
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Load image for ${item.title}`}
                  disabled={!item.imageUrl}
                >
                  <Text
                    style={[
                      styles.placeholderText,
                      highContrast && styles.highContrastText,
                    ]}
                  >
                    {!item.imageUrl
                      ? "Image unavailable"
                      : dataSaver
                        ? "Tap to load image"
                        : "Image unavailable"}
                  </Text>
                </Pressable>
              )}

              <Text
                style={[
                  styles.artworkTitle,
                  highContrast && styles.highContrastText,
                ]}
              >
                {item.title}
              </Text>

              <Text
                style={[
                  styles.creator,
                  highContrast && styles.highContrastText,
                ]}
              >
                {item.creator ?? "Artist unknown"}
              </Text>
            </Pressable>
          );
        }}
        ListFooterComponent={
          hasMore ? (
            <Pressable
              style={styles.searchButton}
              onPress={loadMore}
              disabled={loading}
            >
              <Text style={styles.searchButtonText}>Load More</Text>
            </Pressable>
          ) : undefined
        }
      />

      <Modal
        visible={selectedArtwork !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedArtwork(null)}
      >
        <View style={styles.modalBackground}>
          <View
            style={[
              styles.modalContainer,
              highContrast && styles.highContrastCard,
            ]}
          >
            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedArtwork(null)}
              accessibilityLabel="Close artwork details"
            >
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>

            {selectedArtwork && (
              <ScrollView>
                {selectedArtwork.imageUrl &&
                (!dataSaver || modalImageLoaded) ? (
                  <Image
                    source={{ uri: selectedArtwork.imageUrl }}
                    style={styles.modalImage}
                    resizeMode="contain"
                    accessibilityLabel={`Artwork: ${selectedArtwork.title}`}
                  />
                ) : (
                  <Pressable
                    style={styles.modalPlaceholder}
                    onPress={() => setModalImageLoaded(true)}
                    disabled={!selectedArtwork.imageUrl}
                    accessibilityRole="button"
                    accessibilityLabel={`Load image for ${selectedArtwork.title}`}
                  >
                    <Text
                      style={[
                        styles.placeholderText,
                        highContrast && styles.highContrastText,
                      ]}
                    >
                      {!selectedArtwork.imageUrl
                        ? "Image unavailable"
                        : dataSaver
                          ? "Tap to load image"
                          : "Image unavailable"}
                    </Text>
                  </Pressable>
                )}

                <Text
                  style={[
                    styles.modalTitle,
                    highContrast && styles.highContrastText,
                  ]}
                >
                  {selectedArtwork.title}
                </Text>

                <Text
                  style={[
                    styles.modalCreator,
                    highContrast && styles.highContrastText,
                  ]}
                >
                  {selectedArtwork.creator ?? "Artist unknown"}
                </Text>

                <Pressable
                  style={styles.searchButton}
                  onPress={handleSaveFavourite}
                >
                  <Text style={styles.searchButtonText}>
                    ♡ Save to Favourites
                  </Text>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F4EA",
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#29251F",
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: "#666666",
    marginBottom: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: "#A99A80",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FFFFFF",
    fontSize: 16,
    color: "#29251F",
  },
  highContrastInput: {
    backgroundColor: "#000000",
    color: "#FFFFFF",
    borderColor: "#FFFF00",
  },
  searchButton: {
    backgroundColor: "#76543B",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 12,
  },
  searchButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  resultText: {
    marginVertical: 10,
    color: "#29251F",
  },
  error: {
    color: "red",
    marginVertical: 10,
  },
  artwork: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  image: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8,
  },
  placeholder: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: "#E8E2D6",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 16,
    color: "#29251F",
    fontWeight: "600",
  },
  artworkTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    color: "#29251F",
  },
  creator: {
    fontSize: 14,
    color: "#666666",
    marginTop: 4,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxHeight: "85%",
    backgroundColor: "#F8F4EA",
    borderRadius: 16,
    padding: 15,
  },
  closeButton: {
    alignSelf: "flex-end",
    padding: 10,
  },
  closeButtonText: {
    fontSize: 32,
    color: "#29251F",
  },
  modalImage: {
    width: "100%",
    height: 350,
  },
  modalPlaceholder: {
    width: "100%",
    height: 250,
    backgroundColor: "#E8E2D6",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#29251F",
    marginTop: 15,
  },
  modalCreator: {
    fontSize: 16,
    color: "#666666",
    marginTop: 8,
  },
  highContrastContainer: {
    backgroundColor: "#000000",
  },
  highContrastCard: {
    backgroundColor: "#111111",
    borderWidth: 1,
    borderColor: "#FFFF00",
  },
  highContrastText: {
    color: "#FFFFFF",
  },
  searchContainer: {
    position: "relative",
    justifyContent: "center",
  },
  clearButton: {
    position: "absolute",
    right: 12,
    padding: 8,
  },
  clearButtonText: {
    fontSize: 20,
    color: "#76543B",
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 16,
    color: "#777777",
  },
});
