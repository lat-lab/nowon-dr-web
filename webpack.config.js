const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const CopyPlugin = require('copy-webpack-plugin')
const DotenvWebpack = require('dotenv-webpack')
const dotenv = require('dotenv')

module.exports = (env, argv) => {
  console.log(`This is the Webpack 5 'mode': ${argv.mode}`)

  const __dirname = path.resolve()
  const envPath =
    argv.mode === 'production'
      ? path.join(__dirname, '.env.production')
      : path.join(__dirname, '.env.development')

  // webpack.config.js 에서 env 연결해서 쓰려면 dotenv를 사용해야함 (new DotenvWebpack() 되기 전이라서)
  dotenv.config({path: envPath})

  return {
    mode: argv.mode,
    entry: './src/index.js', // 모듈이 시작되는 부분 (엔트리 포인트)
    output: {
      path: path.resolve('./build'), // 모듈이 시작되는 부분부터 모두 합쳐준 결과물을 저장하는 곳
      filename: 'bundle.[contenthash:8].js', // 합쳐진 결과물 파일 이름 (배포 후 캐시 방지를 위해 해시 포함)
      publicPath: '/',
      clean: true,
    },
    resolve: {
      extensions: ['.jsx', '.js'],
    },
    performance: {hints: false},
    devServer: {
      // DEV_PORT, API_PROXY_TARGET, DEV_NO_OPEN 환경변수로 바꿀 수 있다
      port: Number(process.env.DEV_PORT) || 8000,
      open: !process.env.DEV_NO_OPEN,
      historyApiFallback: true,
      proxy: {
        // 개발 서버에서는 /api 요청을 로컬 api 서버(8001)로 넘긴다 (운영에서는 nginx가 같은 일을 한다)
        '/api': {
          target: process.env.API_PROXY_TARGET || 'http://localhost:8001',
          pathRewrite: {
            '^/api': '',
          },
          changeOrigin: true,
        },
      },
    },
    module: {
      rules: [
        {
          test: /\.(js)x?$/, // js, jsx로 끝나는 모든 파일
          exclude: /node_module/,
          use: {
            loader: 'babel-loader',
          },
        },
        {
          test: /\.css$/, // css로 끝나는 모든 파일
          use: ['style-loader', {loader: 'css-loader', options: {url: false}}],
        },
        {
          test: /\.s[ac]ss$/,
          use: [
            'style-loader',
            {loader: 'css-loader', options: {url: false}},
            {
              loader: 'sass-loader',
              options: {
                api: 'modern',
                sassOptions: {},
              },
            },
          ], // 로더는 한 파일에 여러개가 실행될 때 뒤에서 부터 앞으로 실행된다.
        },
        {
          test: /\.(png|svg|jpe?g|gif|ico)$/i,
          loader: 'file-loader',
          options: {
            name(resourcePath, resourceQuery) {
              if (argv.mode === 'development') {
                return '[path][name].[ext]'
              }

              return 'assets/[name].[ext]'
            },
          },
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: './public/index.html',
        favicon: './public/favicon.ico',
      }),
      new CopyPlugin({
        patterns: [{from: './public/favicon.png', to: ''}],
      }),
      new DotenvWebpack({path: envPath}),
    ],
  }
}
