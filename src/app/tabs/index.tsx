// Import React Native components
import { router } from "expo-router";
// Import React state management
import { useState } from "react";
import { Alert } from "react-native";
import { saveFavourite } from "../../../db/favourites";
// Import React Native components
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

// Import the custom hook for searching museum artworks
import { useMuseumSearch } from "../../hooks/useMuseumSearch";

// Home page artwork categories
const categories = [
  { name: "Landscapes", query: "landscape", icon: "🏞️" },
  { name: "Portraits", query: "portrait", icon: "🖼️" },
  { name: "Still Life", query: "still life", icon: "🌷" },
  { name: "Abstract Art", query: "abstract", icon: "🎨" },
];
export default function Index() {
  const [query, setQuery] = useState(""); // // Track the search input entered by the user
  const [hasSearched, setHasSearched] = useState(false);// Track whether the user has performed a search
  const { items, loading, error, total, search, loadMore, hasMore } = useMuseumSearch();
  /*
 * Handle artwork searching.
 * First, check whether the search field is empty.
 * Then display the search results on the home screen.
 */
  function handleSearch() {
    if (!query.trim()) return;

    setHasSearched(true);
    search(query.trim());
  }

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

  const [selectedArtwork, setSelectedArtwork] =   useState<(typeof items)[number] | null>(null);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pocket Gallery</Text>

      <TextInput
        style={styles.input}
        placeholder="Search artworks..."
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
          style={styles.clearButton}
          onPress={() => {
            setQuery("");
            setHasSearched(false);
          }}
        >
          <Text style={styles.clearButtonText}>Clear Search</Text>
        </Pressable>
      )}

      {/* Display categories only before searching */}
      {!hasSearched && (
        <>
          <Text style={styles.sectionTitle}>Explore Categories</Text>

          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <Pressable
                key={category.name}
                style={styles.categoryCard}
                onPress={() =>
                  router.push({
                    pathname: "/category",
                    params: {
                      name: category.name,
                      query: category.query,
                    },
                  })
                }
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={styles.categoryName}>{category.name}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {/* Show search results only after searching */}
      {hasSearched && (
        <>
          <Text style={styles.resultText}>
            {total > 0 ? `${total} artworks found` : ""}
          </Text>

          {loading && <ActivityIndicator size="large" />}

          {error && <Text style={styles.error}>{error}</Text>}

          <FlatList
            data={items}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
          <Pressable
            style={styles.artwork}
            onPress={() => setSelectedArtwork(item)}
          >
                {item.imageUrl ? (
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                    accessibilityLabel={`Artwork: ${item.title}`}
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text>Image unavailable</Text>
                  </View>
                )}

                <Text style={styles.artworkTitle}>{item.title}</Text>

                <Text style={styles.creator}>
                  {item.creator ?? "Artist unknown"}
                </Text>
              </Pressable>
                  )}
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
                  <Text style={styles.loadMoreText}>Load More</Text>
                )}
              </Pressable>
            ) : undefined
          }
        />
      </>
  )}
      {/* Artwork detail pop-up Modal */}
      <Modal
        visible={selectedArtwork !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedArtwork(null)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedArtwork(null)}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>

            {selectedArtwork && (
              <ScrollView>
                {selectedArtwork.imageUrl ? (
                  <Image
                    source={{ uri: selectedArtwork.imageUrl }}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.modalImagePlaceholder}>
                    <Text>Image unavailable</Text>
                  </View>
                )}

                <Text style={styles.modalTitle}>
                  {selectedArtwork.title}
                </Text>

                <Text style={styles.modalCreator}>
                  {selectedArtwork.creator ?? "Artist unknown"}
                  <Pressable
                    style={styles.searchButton}
                    onPress={handleSaveFavourite}
                    accessibilityRole="button"
                  >
                    <Text style={styles.searchButtonText}>
                      ♡ Save to Favourites
                    </Text>
                  </Pressable>
                </Text>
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
    color: "red",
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
});
