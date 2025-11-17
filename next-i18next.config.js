const path = require("path");

module.exports = {
  i18n: {
    locales: ["ar", "en", "es", "fr", "ko", "zh-CN"],
    defaultLocale: "en",
    localeDetection: false,
    localePath: path.resolve("./public/locales"),
  },
};
