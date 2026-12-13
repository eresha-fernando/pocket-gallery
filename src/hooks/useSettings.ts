
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { getSettings, saveSettings } from "../../db/settings";

export function useSettings() {
  const [highContrast, setHighContrast] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoadingSettings(true);

      getSettings()
        .then((savedSettings) => {
          if (active) {
            setHighContrast(savedSettings.highContrast);
            setDataSaver(savedSettings.dataSaver);
          }
        })
        .catch((error) => {
          console.error("Could not load settings:", error);
        })
        .finally(() => {
          if (active) {
            setLoadingSettings(false);
          }
        });

      return () => {
        active = false;
      };
    }, [])
  );

  const updateSettings = useCallback(
    async (newHighContrast: boolean, newDataSaver: boolean) => {
      await saveSettings(newHighContrast, newDataSaver);
      setHighContrast(newHighContrast);
      setDataSaver(newDataSaver);
    },
    []
  );

  return {
    highContrast,
    dataSaver,
    loadingSettings,
    updateSettings,
  };
}
