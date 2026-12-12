
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  deleteFavourite,
  getFavourites,
} from "../../../db/favourites";

type Favourite = Awaited<ReturnType<typeof getFavourites>>[number];

export default function FavouritesScreen() {
  const [items, setItems] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);

  // Load favourites whenever this screen becomes active
  const loadFavourites = useCallback(async () => {
    try {
      setLoading(true);
      const saved = await getFavourites();
      setItems(saved);
    } catch (error) {
      Alert.alert("Error", "Could not load favourites.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFavourites();
    }, [loadFavourites])
  );

  // Delete a favourite artwork
  function handleDelete(id: number) {
    Alert.alert(
      "Remove Favourite",
      "Do you want to remove this artwork?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteFavourite(id);
              await loadFavourites();
            } catch (error) {
              Alert.alert("Error", "Could not remove favourite.");
            }
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Favourites</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#76543B" />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No favourite artworks yet.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.artwork}>
              {item.imageUrl ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.image}
                />
              ) : (
                <View style={styles.placeholder}>
                  <Text>Image unavailable</Text>
                </View>
              )}

              <Text style={styles.artworkTitle}>
                {item.title}
              </Text>

              <Text style={styles.creator}>
                {item.creator ?? "Artist unknown"}
              </Text>

              <Pressable
                style={styles.removeButton}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={styles.removeButtonText}>
                  Remove Favourite
                </Text>
              </Pressable>
            </View>
          )}
        />
      )}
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
    fontSize: 24,
    fontWeight: "bold",
    color: "#29251F",
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: "#666666",
    textAlign: "center",
    marginTop: 40,
  },
  artwork: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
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
  removeButton: {
    backgroundColor: "#76543B",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  removeButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
