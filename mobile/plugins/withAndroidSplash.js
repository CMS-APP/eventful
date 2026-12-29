const path = require("path");

const { withAndroidSplashScreen } = require(
  path.join(
    __dirname,
    "..",
    "node_modules",
    "expo-splash-screen",
    "plugin",
    "build",
    "withAndroidSplashScreen.js"
  )
);

module.exports = function withAndroidSplash(config, props) {
  return withAndroidSplashScreen(config, props);
};
