import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator, Alert, FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { saveFavourite } from "../../db/favourites";

import { useMuseumSearch } from "../hooks/useMuseumSearch";

export default function CategoryScreen() {
  const { name, query } = useLocalSearchParams<{
    name: string;
    query: string;
  }>();

  const {
    items,
    loading,
    error,
    search,
  } = useMuseumSearch();

  const [selectedArtwork, setSelectedArtwork] =
  useState<(typeof items)[number] | null>(null);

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

  // Search when the category screen opens
  useEffect(() => {
    if (query) {
      search(query);
    }
  }, [query]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{name}</Text>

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
              />
            ) : null}

            <Text style={styles.artworkTitle}>
              {item.title}
            </Text>

            <Text style={styles.creator}>
              {item.creator ?? "Artist unknown"}
            </Text>
          </Pressable>
        )}
      />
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
                        <Text>Image unavailable</Text>
                        )}

                        <Text style={styles.modalTitle}>
                        {selectedArtwork.title}
                        </Text>

                        <Text style={styles.modalCreator}>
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
    paddingTop: 50,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#29251F",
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
  artworkTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
  },
  creator: {
    color: "#666666",
    marginTop: 4,
  },
  error: {
    color: "red",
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
});
