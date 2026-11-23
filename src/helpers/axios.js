import axios from 'axios'
import APIConfig from '../services/api.config'
import {storage} from './storage'

export default class Axios {
  static instance = null

  constructor() {
    this.session = axios.create()

    this.session.interceptors.response.use(
      (response) => {
        return response
      },
      async (err) => {
        const originalConfig = err.config
        // accessToken 만료
        // (_retry = true) : 다시호출한 액션인데 401 에러가 나는 경우는 에러로 떨어져서 redux 미들웨어에서 걸리게 한다
        if (err.response && err.response.status === 401 && !originalConfig._retry) {
          originalConfig._retry = true

          // 재발급은 한 번만 보낸다. 재발급하면 리프레시 토큰도 새로 바뀌므로,
          // 동시에 401 을 받은 다른 요청이 또 재발급을 부르면 그쪽은 실패해 로그아웃된다.
          // 그래서 나머지 요청은 같은 결과를 기다렸다가 새 토큰으로 다시 보낸다.
          if (!Axios.reissuing) {
            Axios.reissuing = Axios.reissue().finally(() => {
              Axios.reissuing = null
            })
          }
          const accessToken = await Axios.reissuing

          originalConfig.headers.Authorization = `Bearer ${accessToken}`
          return axios(originalConfig)
        }

        return Promise.reject(err)
      },
    )
  }

  static getInstance(type = null) {
    if (Axios.instance === null) {
      // instance 가 없는 경우 새롭게 세팅
      Axios.instance = new Axios()
      if (type === 'deleteHeader') {
        Axios.instance.deleteFileHeader()
      } else {
        if (Axios.instance.getToken()) {
          if (type === 'file') {
            Axios.instance.setFileHeader()
          }
          if (type === 'refresh') {
            Axios.instance.setRefreshToken()
          }
          Axios.instance.setToken()
        } else {
          delete Axios.instance.session.defaults.headers.common['Authorization']
        }
      }
    } else {
      if (type) {
        // instance 는 있으나 type 에 따라 새로 세팅
        switch (type) {
          case 'deleteHeader':
            Axios.instance.deleteFileHeader()
            break
          case 'file':
            Axios.instance.setFileHeader()
            break
          case 'refresh':
            Axios.instance.setRefreshToken()
            break
          default:
            break
        }
      }
    }

    return this.instance
  }

  // 진행 중인 토큰 재발급 (없으면 null)
  static reissuing = null

  // 리프레시 토큰으로 토큰을 다시 받아 저장하고 새 accessToken 을 돌려준다.
  // 재발급 요청이 실패하면(리프레시 토큰 만료 등) 그 오류가 그대로 올라가 redux 미들웨어가 로그아웃시킨다
  static async reissue() {
    const response = await axios.post(
      `${APIConfig.url}/auth/reissue`,
      {},
      {
        headers: {
          Authorization: `Bearer ${storage.get('refreshToken')}`,
        },
      },
    )

    if (response.data.code !== 200) {
      storage.clear()
      localStorage.clear()
      Axios.goLogout()
      throw new Error('토큰을 다시 받지 못했습니다.')
    }

    const {accessToken, refreshToken} = response.data.data
    storage.set('accessToken', accessToken)
    storage.set('refreshToken', refreshToken)
    // 로그인 유지를 선택한 경우에만 localStorage 에도 갱신한다
    if (localStorage.getItem('accessToken')) {
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
    }
    // 다음 요청부터 새 토큰을 쓰도록 인스턴스를 다시 만든다
    if (Axios.instance) Axios.instance.deleteToken()
    return accessToken
  }

  // 로그인 화면으로 보낸다. 운영자 화면(/admin 아래)에서는 운영자 로그인으로 보낸다
  static goLogout() {
    const isAdmin = window.location.pathname.indexOf('/admin') === 0
    window.location.href = isAdmin ? '/admin/login' : '/login'
  }

  getToken = () => {
    this.token = storage.get('accessToken')
    this.refreshToken = storage.get('refreshToken')
    return !!this.token
  }

  setToken = (token) => {
    if (token) {
      this.token = token
    }
    this.session.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
  }

  deleteToken = () => {
    delete this.session.defaults.headers.common['Authorization']
    Axios.instance = null
  }

  setRefreshToken = (refreshToken) => {
    if (refreshToken) {
      this.refreshToken = refreshToken
    }
    this.session.defaults.headers.common['Refresh'] = `Bearer ${this.refreshToken}`
  }

  deleteRefreshToken = () => {
    delete this.session.defaults.headers.common['Refresh']
  }

  setFileHeader = () => {
    this.session.defaults.headers.common['Content-Type'] = 'multipart/form-data'
  }

  deleteFileHeader = () => {
    delete this.session.defaults.headers.common['Content-Type']
  }

  get = (...params) => this.session.get(...params)
  post = (...params) => this.session.post(...params)
  put = (...params) => this.session.put(...params)
  patch = (...params) => this.session.patch(...params)
  delete = (...params) => this.session.delete(...params)
}
