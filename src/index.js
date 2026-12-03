import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import {Provider} from 'react-redux'
import {store, restoreToken} from './helpers'
import moment from 'moment'

import 'moment/locale/ko'

import './assets/base.scss'

moment.locale('ko')

restoreToken()

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>,
)
