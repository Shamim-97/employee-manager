const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const DependencyExtractionWebpackPlugin = require('@wordpress/dependency-extraction-webpack-plugin');

// Replace the default DependencyExtractionWebpackPlugin with one that excludes
// @wordpress/dataviews — plugin-ui bundles it internally, so it must NOT be
// treated as an external (there is no wp.dataviews global on the page).
const plugins = defaultConfig.plugins.filter(
  (p) => p.constructor.name !== 'DependencyExtractionWebpackPlugin'
);

// plugin-ui imports @wordpress/dataviews/wp (a sub-path export).
// There is no wp.dataviews global in WP core, so we must bundle it instead.
const BUNDLE_AS_LOCAL = ( request ) =>
  request === '@wordpress/dataviews' ||
  request.startsWith( '@wordpress/dataviews/' );

plugins.push(
  new DependencyExtractionWebpackPlugin({
    requestToExternal( request ) {
      if ( BUNDLE_AS_LOCAL( request ) ) return false;
    },
    requestToExternalModule( request ) {
      if ( BUNDLE_AS_LOCAL( request ) ) return false;
    },
    requestToHandle( request ) {
      if ( BUNDLE_AS_LOCAL( request ) ) return false;
    },
  })
);

module.exports = {
  ...defaultConfig,
  entry: {
    index: './src/index.js',
  },
  plugins,
};
