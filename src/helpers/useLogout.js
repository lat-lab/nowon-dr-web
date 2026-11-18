import {useDispatch} from 'react-redux'
import {authActions} from '../actions/auth.action'

// 로그아웃: 서버에 알린 뒤(실패해도) 토큰을 지우고 로그인 화면으로 보낸다
//  - redirectPath: 참여자 '/login', 운영자 '/admin/login'
export default function useLogout(redirectPath = '/login') {
  const dispatch = useDispatch()

  return () => {
    dispatch(authActions.logout())
      .unwrap()
      .catch(() => {})
      .finally(() => {
        dispatch(authActions.resetAuthState())
        window.location.href = redirectPath
      })
  }
}
