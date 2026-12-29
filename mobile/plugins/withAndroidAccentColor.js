const { AndroidConfig, withAndroidStyles } = require("@expo/config-plugins");

module.exports = function withAndroidAccentColor(config, { color }) {
  return withAndroidStyles(config, (config) => {
    config.modResults = AndroidConfig.Styles.assignStylesValue(
      config.modResults,
      {
        add: true,
        parent: AndroidConfig.Styles.getAppThemeGroup(),
        name: "colorAccent",
        value: color
      }
    );
    return config;
  });
};
