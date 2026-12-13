
import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import {
  ActivityIndicator,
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

// Home page artwork categories
const categories = [
  { name: "Animals", query: "cat", icon: "🐈" },
  { name: "Nature", query: "nature", icon: "🌿" },
  { name: "Landscapes", query: "landscape", icon: "🏞️" },
  { name: "Portraits", query: "portrait", icon: "🖼️" },
  { name: "Flowers", query: "flowers", icon: "🌷" },
  { name: "Architecture", query: "architecture", icon: "🏛️" },
];

export default function Index() {
  const [query, setQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const {
    items,
    loading,
    error,
    total,
    search,
    loadMore,
    hasMore,
  } = useMuseumSearch();

  const { highContrast, dataSaver, loadingSettings } = useSettings();

  const [loadedImages, setLoadedImages] = useState<number[]>([]);
  const [modalImageLoaded, setModalImageLoaded] = useState(false);

  const [selectedArtwork, setSelectedArtwork] =
    useState<(typeof items)[number] | null>(null);

  // Load an image when the user taps its placeholder
  function handleLoadImage(id: number) {
    setLoadedImages((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  }

  // Open artwork details
  function handleOpenArtwork(item: (typeof items)[number]) {
    setSelectedArtwork(item);
    setModalImageLoaded(false);
  }

  // Dynamic styles for High Contrast
  const dynamicStyles = {
    container: {
      backgroundColor: highContrast ? "#000000" : "#F8F4EA",
    },
    title: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    sectionTitle: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    resultText: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    input: {
      backgroundColor: highContrast ? "#000000" : "#FFFFFF",
      color: highContrast ? "#FFFFFF" : "#29251F",
      borderColor: highContrast ? "#FFFFFF" : "#A99A80",
    },
    artwork: {
      backgroundColor: highContrast ? "#000000" : "#FFFFFF",
      borderColor: highContrast ? "#FFFFFF" : "#FFFFFF",
      borderWidth: highContrast ? 1 : 0,
    },
    artworkTitle: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    creator: {
      color: highContrast ? "#DDDDDD" : "#666666",
    },
    categoryCard: {
      backgroundColor: highContrast ? "#000000" : "#FFFFFF",
      borderColor: highContrast ? "#FFFFFF" : "#FFFFFF",
      borderWidth: highContrast ? 1 : 0,
    },
    categoryName: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    emptyText: {
      color: highContrast ? "#FFFFFF" : "#666666",
    },
    placeholder: {
      backgroundColor: highContrast ? "#222222" : "#E8E2D6",
      color: "#FFFFFF",
    },
    modalContainer: {
      backgroundColor: highContrast ? "#000000" : "#F8F4EA",
      borderColor: highContrast ? "#FFFFFF" : "#F8F4EA",
      borderWidth: highContrast ? 1 : 0,
    },
    modalTitle: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    modalCreator: {
      color: highContrast ? "#DDDDDD" : "#666666",
    },
    closeButtonText: {
      color: highContrast ? "#FFFFFF" : "#29251F",
    },
    clearButton: {
      backgroundColor: highContrast ? "#222222" : "#E8E2D6",
      borderColor: highContrast ? "#FFFFFF" : "#E8E2D6",
      borderWidth: highContrast ? 1 : 0,
    },
    clearButtonText: {
      color: highContrast ? "#FFFFFF" : "#76543B",
    },
  };

  // Search artworks
  function handleSearch() {
    if (!query.trim()) return;

    setHasSearched(true);
    setLoadedImages([]);
    search(query.trim());
  }

  // Save artwork to favourites
  async function handleSaveFavourite() {
    if (!selectedArtwork) return;

    try {
      await saveFavourite(selectedArtwork);

      Alert.alert(
        "Success",
        "Artwork saved to your favourites!"
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Could not save this artwork."
      );
    }
  }

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <Text style={[styles.title, dynamicStyles.title]}>
        Pocket Gallery
      </Text>

      <TextInput
        style={[styles.input, dynamicStyles.input]}
        placeholder="Search artworks..."
        placeholderTextColor={highContrast ? "#CCCCCC" : "#777777"}
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSearch}
        returnKeyType="search"
      />

      {/* Search button */}
      <Pressable
        style={styles.searchButton}
        onPress={handleSearch}
        disabled={!query.trim() || loading}
        accessibilityRole="button"
        accessibilityLabel="Search artworks"
      >
        <Text style={styles.searchButtonText}>Search</Text>
      </Pressable>

      {/* Clear Search button */}
      {hasSearched && (
        <Pressable
          style={[styles.clearButton, dynamicStyles.clearButton]}
          onPress={() => {
            setQuery("");
            setHasSearched(false);
            setLoadedImages([]);
          }}
        >
          <Text style={[styles.clearButtonText, dynamicStyles.clearButtonText]}>
            Clear Search
          </Text>
        </Pressable>
      )}

      {/* Categories before searching */}
      {!hasSearched && (
        <>
          <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>
            Explore Categories
          </Text>

          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <Pressable
                key={category.name}
                style={[styles.categoryCard, dynamicStyles.categoryCard]}
                onPress={() =>
                  router.push({
                    pathname: "/tabs/category-results",
                    params: {
                      name: category.name,
                      query: category.query,
                    },
                  })
                }
              >
                <Text style={styles.categoryIcon}>
                  {category.icon}
                </Text>

                <Text style={[styles.categoryName, dynamicStyles.categoryName]}>
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {/* Search results */}
      {hasSearched && (
        <>
          <Text style={[styles.resultText, dynamicStyles.resultText]}>
            {total > 0 ? `${total} artworks found` : ""}
          </Text>

          {loading && <ActivityIndicator size="large" />}

          {/* Error message */}
          {error && (
            <View style={styles.stateContainer}>
              <Text style={styles.error}>
                Could not load artworks. Please try again.
              </Text>

              <Pressable
                style={styles.searchButton}
                onPress={() => {
                  if (items.length === 0) {
                    search(query.trim());
                  } else {
                    loadMore();
                  }
                }}
              >
                <Text style={styles.searchButtonText}>
                  Try Again
                </Text>
              </Pressable>
            </View>
          )}

          <FlatList
            data={items}
            keyExtractor={(item) => item.id.toString()}
            ListEmptyComponent={() => {
              if (loading || error) {
                return null;
              }
              return (
                <Text style={[styles.emptyText, dynamicStyles.emptyText]}>
                  No artworks found.
                </Text>
              );
            }}
            renderItem={({ item }) => {
              const imageLoaded =
                !dataSaver || loadedImages.includes(item.id);

              return (
                <View style={[styles.artwork, dynamicStyles.artwork]}>
                  {item.imageUrl && !loadingSettings && imageLoaded ? (
                    <Pressable
                      onPress={() => handleOpenArtwork(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${item.title}`}
                    >
                      <Image
                        source={{ uri: item.imageUrl }}
                        style={styles.image}
                        accessibilityLabel={`Artwork: ${item.title}`}
                      />
                    </Pressable>
                  ) : (
                    <Pressable
                      style={styles.imagePlaceholder}
                      onPress={() => handleLoadImage(item.id)}
                      disabled={
                        !item.imageUrl ||
                        loadingSettings ||
                        !dataSaver
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Load image for ${item.title}`}
                    >
                      <Text style={dynamicStyles.placeholder}>
                        {!item.imageUrl
                          ? "Image unavailable"
                          : loadingSettings
                            ? "Loading settings..."
                            : dataSaver
                              ? "Tap to load image"
                              : "Image unavailable"}
                      </Text>
                    </Pressable>
                  )}

                  <Pressable
                    onPress={() => handleOpenArtwork(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`View details for ${item.title}`}
                  >
                    <Text style={[styles.artworkTitle, dynamicStyles.artworkTitle]}>
                      {item.title}
                    </Text>
                  </Pressable>

                  <Text style={[styles.creator, dynamicStyles.creator]}>
                    {item.creator ?? "Artist unknown"}
                  </Text>
                </View>
              );
            }}
            ListFooterComponent={
              hasMore ? (
                <Pressable
                  style={styles.loadMoreButton}
                  onPress={loadMore}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel="Load more artworks"
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.loadMoreText}>
                      Load More
                    </Text>
                  )}
                </Pressable>
              ) : undefined
            }
          />
        </>
      )}

      {/* Artwork detail modal */}
      <Modal
        visible={selectedArtwork !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedArtwork(null)}
      >
        <View style={styles.modalBackground}>
          <View style={[styles.modalContainer, dynamicStyles.modalContainer]}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedArtwork(null)}
              accessibilityRole="button"
              accessibilityLabel="Close artwork details"
            >
              <Text style={[styles.closeButtonText, dynamicStyles.closeButtonText]}>
                ×
              </Text>
            </Pressable>

            {selectedArtwork && (
              <ScrollView>
                {selectedArtwork.imageUrl &&
                !loadingSettings &&
                (!dataSaver || modalImageLoaded) ? (
                  <Image
                    source={{ uri: selectedArtwork.imageUrl }}
                    style={styles.modalImage}
                    resizeMode="contain"
                    accessibilityLabel={`Artwork: ${selectedArtwork.title}`}
                  />
                ) : (
                  <Pressable
                    style={styles.modalImagePlaceholder}
                    onPress={() => setModalImageLoaded(true)}
                    disabled={
                      !selectedArtwork.imageUrl ||
                      loadingSettings ||
                      !dataSaver
                    }
                    accessibilityRole="button"
                    accessibilityLabel="Load artwork image"
                  >
                    <Text style={dynamicStyles.placeholder}>
                      {!selectedArtwork.imageUrl
                        ? "Image unavailable"
                        : loadingSettings
                          ? "Loading settings..."
                          : dataSaver
                            ? "Tap to load image"
                            : "Image unavailable"}
                    </Text>
                  </Pressable>
                )}

                <Text style={[styles.modalTitle, dynamicStyles.modalTitle]}>
                  {selectedArtwork.title}
                </Text>

                <Text style={[styles.modalCreator, dynamicStyles.modalCreator]}>
                  {selectedArtwork.creator ?? "Artist unknown"}
                </Text>

                <Pressable
                  style={styles.searchButton}
                  onPress={handleSaveFavourite}
                  accessibilityRole="button"
                  accessibilityLabel="Save to favourites"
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
    padding: 20,
    paddingTop: 40,
    backgroundColor: "#F8F4EA",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#29251F",
  },
  input: {
    borderWidth: 1,
    borderColor: "#A99A80",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FFFFFF",
    fontSize: 16,
  },
  resultText: {
    marginVertical: 12,
  },
  error: {
    color: "#FF5555",
    marginBottom: 10,
  },
  artwork: {
    marginBottom: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
  },
  image: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 8,
  },
  imagePlaceholder: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: "#E8E2D6",
    alignItems: "center",
    justifyContent: "center",
  },
  artworkTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
  },
  creator: {
    fontSize: 14,
    color: "#666666",
    marginTop: 4,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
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
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  closeButtonText: {
    fontSize: 32,
    color: "#29251F",
    fontWeight: "bold",
  },
  modalImage: {
    width: "100%",
    height: 350,
  },
  modalImagePlaceholder: {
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
    marginBottom: 15,
  },
  searchButton: {
    backgroundColor: "#76543B",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  searchButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  loadMoreButton: {
    backgroundColor: "#76543B",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 20,
  },
  loadMoreText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#29251F",
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  categoryCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    marginBottom: 12,
    alignItems: "center",
  },
  categoryIcon: {
    fontSize: 35,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#29251F",
  },
  clearButton: {
    backgroundColor: "#E8E2D6",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  clearButtonText: {
    color: "#76543B",
    fontSize: 16,
    fontWeight: "bold",
  },
  stateContainer: {
    alignItems: "center",
    padding: 25,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 15,
    color: "#666666",
    textAlign: "center",
  },
});
