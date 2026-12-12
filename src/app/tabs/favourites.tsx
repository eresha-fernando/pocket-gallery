import { StyleSheet, Text, View } from "react-native";

export default function FavouritesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Favourites</Text>
      <Text>Your saved artworks will appear here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F4EA",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#29251F",
    marginBottom: 15,
  },
});