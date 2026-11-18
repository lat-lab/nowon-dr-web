import {configureStore, isRejectedWithValue} from '@reduxjs/toolkit'
import rootReducer from '../actions'
import {authActions} from '../actions/auth.action'

export const handleError = (api) => (next) => (action) => {
  // api 요청 후 뒷단에서 엑세스 토큰 관련 에러가 날 경우 로그아웃 처리
  //  -> (재발급까지 실패한 경우이므로 토큰이 일치하지 않을 가능성 높음)
  // 단, 로그인 요청 자체의 401(아이디·비밀번호 오류)은 화면에서 문구로 처리한다
  if (isRejectedWithValue(action)) {
    const isLoginAction = action.type && action.type.indexOf('auth/LOGIN') === 0
    if (action.payload && action.payload.code === 401 && !isLoginAction) {
      api.dispatch(authActions.resetAuthState())

      const isAdmin = window.location.pathname.indexOf('/admin') === 0
      window.location.href = isAdmin ? '/admin/login' : '/login'
    }
  }

  return next(action)
}

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({serializableCheck: false}).concat(handleError),
})
