const rewireReactHotLoader = require("react-app-rewire-hot-loader");

module.exports = function override(config, env) {
  config = rewireReactHotLoader(config, env);

  config.output = {
    ...config.output, // copy all settings
    filename: "static/js/[name].js",
    chunkFilename: "static/js/[name].chunk.js",
  };

  const miniCssExtractPlugin = config.plugins.find(
    (element) => element.constructor.name === "MiniCssExtractPlugin",
  );
  miniCssExtractPlugin.options.filename = "static/css/[name].css";
  miniCssExtractPlugin.options.chunkFilename = "static/css/[name].css";

  return config;
};
