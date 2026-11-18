import {storage} from './storage'

// 로그인 토큰 저장·확인·삭제
//  - 기본은 sessionStorage (브라우저를 닫으면 사라진다)
//  - "로그인 유지"를 고른 경우에만 localStorage 에도 남긴다

export const saveToken = ({accessToken, refreshToken}, isKeepLogin = false) => {
  storage.set('accessToken', accessToken)
  storage.set('refreshToken', refreshToken)
  if (isKeepLogin) {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
  }
}

// 앱이 시작될 때 한 번: "로그인 유지"로 남겨 둔 토큰이 있으면 되살린다
export const restoreToken = () => {
  if (storage.get('accessToken')) return
  const accessToken = localStorage.getItem('accessToken')
  const refreshToken = localStorage.getItem('refreshToken')
  if (accessToken && refreshToken) {
    storage.set('accessToken', accessToken)
    storage.set('refreshToken', refreshToken)
  }
}

export const hasToken = () => !!storage.get('accessToken')

export const clearToken = () => {
  storage.clear()
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
}
