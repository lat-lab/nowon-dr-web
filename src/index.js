import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import {Provider} from 'react-redux'
import {store, restoreToken} from './helpers'
import moment from 'moment'

import 'moment/locale/ko'

import './assets/base.scss'

moment.locale('ko')

// "로그인 유지"로 남겨 둔 토큰이 있으면 되살린다
restoreToken()

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>,
)
