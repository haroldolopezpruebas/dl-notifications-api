const webpack = require('webpack');
const path = require('path');
const nodeExternals = require('webpack-node-externals');
const ESLintPlugin = require('eslint-webpack-plugin');

const config = {
  entry: ['webpack/hot/poll?100', './src/index.ts'],
  watch: false,
  target: 'node',
  externals: [
    nodeExternals({
      allowlist: ['webpack/hot/poll?100'],
    }),
  ],
  module: {
    rules: [
      {
        test: /.tsx?$/,
        use: ['ts-loader'],
        exclude: /node_modules/,
      },
    ],
  },
  mode: 'development',
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
  plugins: [new webpack.HotModuleReplacementPlugin(), new ESLintPlugin()],
  output: {
    path: path.join(__dirname, 'dist'),
    filename: 'index.js',
  },
};

module.exports = () => {
  switch (process.env.NODE_ENV) {
    case 'prod':
      config.mode = 'prod';
      config.watch = false;
      break;
    case 'development':
      config.mode = 'development';
      config.watch = false;
      break;
    case 'stage':
      config.mode = 'stage';
      config.watch = false;
      break;
    default:
      break;
  }
  return config;
};