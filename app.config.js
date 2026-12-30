const { expo } = require('./app.json');

/** Injects the Maps key from `.env` when present. Expo Go still works without it. */
module.exports = () => {
  const mapsKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  return {
    ...expo,
    ios: {
      ...expo.ios,
      config: {
        ...expo.ios.config,
        ...(mapsKey ? { googleMapsApiKey: mapsKey } : {}),
      },
    },
    android: {
      ...expo.android,
      ...(mapsKey
        ? {
            config: {
              googleMaps: { apiKey: mapsKey },
            },
          }
        : {}),
    },
  };
};
