
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { initializeDatabase } from "../../db/client";

export default function RootLayout() {
  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseError, setDatabaseError] = useState(false);

  useEffect(() => {
    initializeDatabase()
      .then(() => {
        console.log("Database initialized successfully");
        setDatabaseReady(true);
      })
      .catch((error) => {
        console.error("Database initialization failed:", error);
        setDatabaseError(true);
      });
  }, []);

  if (databaseError) {
    return (
      <View style={styles.container}>
        <Text>Could not initialize the database.</Text>
      </View>
    );
  }

  if (!databaseReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#76543B" />
        <Text style={styles.message}>
          Preparing Pocket Gallery...
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="tabs" options={{ headerShown: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F4EA",
    justifyContent: "center",
    alignItems: "center",
  },
  message: {
    marginTop: 12,
    fontSize: 16,
    color: "#76543B",
  },
});
