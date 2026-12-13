
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { getSettings, saveSettings } from "../../../db/settings";

const features = [
  "Search and discover museum artworks",
  "Explore different artwork categories",
  "View artwork images and details",
  "Save and manage favourite artworks",
];

const technologies = [
  "React Native and Expo",
  "TypeScript",
  "Cleveland Museum of Art Open Access API",
  "SQLite and Drizzle ORM",
];

export default function AboutScreen() {
  const [highContrast, setHighContrast] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    getSettings()
      .then((savedSettings) => {
        setHighContrast(savedSettings.highContrast);
        setDataSaver(savedSettings.dataSaver);
        setSettingsLoaded(true);
      })
      .catch(() => {
        Alert.alert("Error", "Could not load your settings.");
        setSettingsLoaded(true);
      });
  }, []);

  async function toggleHighContrast(value: boolean) {
    const previousValue = highContrast;
    setHighContrast(value);

    try {
      await saveSettings(value, dataSaver);
    } catch {
      setHighContrast(previousValue);
      Alert.alert("Error", "Could not save high contrast setting.");
    }
  }

  async function toggleDataSaver(value: boolean) {
    const previousValue = dataSaver;
    setDataSaver(value);

    try {
      await saveSettings(highContrast, value);
    } catch {
      setDataSaver(previousValue);
      Alert.alert("Error", "Could not save data saver setting.");
    }
  }

  return (
    <ScrollView
      style={[
        styles.container,
        highContrast && styles.highContrastContainer,
      ]}
    >
      <Text style={[styles.title, highContrast && styles.highContrastText]}>
        About Pocket Gallery
      </Text>

      <Text style={[styles.subtitle, highContrast && styles.highContrastText]}>
        Discover art. Explore history. Save your favourites.
      </Text>

      <Text
        style={[
          styles.description,
          highContrast && styles.highContrastText,
        ]}
      >
        Pocket Gallery is a mobile application that allows users
        to explore artworks from the Cleveland Museum of Art
        collection.
      </Text>

      <View style={[styles.card, highContrast && styles.highContrastCard]}>
        <Text style={[styles.sectionTitle, highContrast && styles.highContrastText]}>
          App Features
        </Text>

        {features.map((feature, index) => (
          <Text
            key={index}
            style={[styles.listItem, highContrast && styles.highContrastText]}
          >
            • {feature}
          </Text>
        ))}
      </View>

      <View style={[styles.card, highContrast && styles.highContrastCard]}>
        <Text style={[styles.sectionTitle, highContrast && styles.highContrastText]}>
          Technologies Used
        </Text>

        {technologies.map((technology, index) => (
          <Text
            key={index}
            style={[styles.listItem, highContrast && styles.highContrastText]}
          >
            • {technology}
          </Text>
        ))}
      </View>

      <View style={[styles.card, highContrast && styles.highContrastCard]}>
        <Text style={[styles.sectionTitle, highContrast && styles.highContrastText]}>
          Artwork Data Source
        </Text>

        <Text style={[styles.description, highContrast && styles.highContrastText]}>
          Artwork information and images are retrieved from
          the Cleveland Museum of Art Open Access API.
        </Text>
      </View>

      <View style={[styles.card, highContrast && styles.highContrastCard]}>
        <Text style={[styles.sectionTitle, highContrast && styles.highContrastText]}>
          Settings
        </Text>

        <View style={styles.settingRow}>
          <View style={styles.settingDescription}>
            <Text
              style={[
                styles.settingTitle,
                highContrast && styles.highContrastText,
              ]}
            >
              High contrast
            </Text>
            <Text
              style={[
                styles.settingHelp,
                highContrast && styles.highContrastText,
              ]}
            >
              Use stronger colours for better visibility.
            </Text>
          </View>

          <Switch
            value={highContrast}
            onValueChange={toggleHighContrast}
            disabled={!settingsLoaded}
            accessibilityLabel="High contrast"
            trackColor={{ false: "#999999", true: "#FFFF00" }}
            thumbColor={highContrast ? "#000000" : "#FFFFFF"}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingDescription}>
            <Text
              style={[
                styles.settingTitle,
                highContrast && styles.highContrastText,
              ]}
            >
              Data saver
            </Text>
            <Text
              style={[
                styles.settingHelp,
                highContrast && styles.highContrastText,
              ]}
            >
              Reduce automatic artwork image loading.
            </Text>
          </View>

          <Switch
            value={dataSaver}
            onValueChange={toggleDataSaver}
            disabled={!settingsLoaded}
            accessibilityLabel="Data saver"
            trackColor={{ false: "#999999", true: "#FFFF00" }}
            thumbColor={dataSaver ? "#000000" : "#FFFFFF"}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerTitle, highContrast && styles.highContrastText]}>
          Pocket Gallery
        </Text>
        <Text style={[styles.footerText, highContrast && styles.highContrastText]}>
          Student Project
        </Text>
        <Text style={[styles.footerText, highContrast && styles.highContrastText]}>
          Savonia University of Applied Sciences
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F4EA",
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#29251F",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#76543B",
    marginBottom: 15,
  },
  description: {
    fontSize: 15,
    color: "#555555",
    lineHeight: 23,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#29251F",
    marginBottom: 12,
  },
  listItem: {
    fontSize: 15,
    color: "#555555",
    lineHeight: 25,
    marginBottom: 5,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#DDDDDD",
  },
  settingDescription: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#29251F",
  },
  settingHelp: {
    fontSize: 14,
    color: "#555555",
    lineHeight: 20,
    marginTop: 4,
  },
  highContrastContainer: {
    backgroundColor: "#000000",
  },
  highContrastCard: {
    backgroundColor: "#111111",
    borderColor: "#FFFF00",
    borderWidth: 1,
  },
  highContrastText: {
    color: "#FFFFFF",
  },
  footer: {
    alignItems: "center",
    paddingVertical: 25,
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#76543B",
  },
  footerText: {
    fontSize: 13,
    color: "#777777",
    marginTop: 5,
  },
});
