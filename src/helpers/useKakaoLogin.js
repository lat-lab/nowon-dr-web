import React from 'react'
import {useDispatch} from 'react-redux'
import {kakaoActions, KAKAO_SIGNUP_KEY} from '../actions/kakao.action'
import {storage} from './storage'
import {getErrorInfo} from './utility'

// 카카오 인가 화면으로 보낸다. 카카오는 매번 아이디·비밀번호를 묻는다 (서버가 만든 주소에 prompt=login)
// 카카오 연결 전(키가 비어 있음)에는 "준비 중" 안내를 띄운다
export default function useKakaoLogin() {
  const dispatch = useDispatch()
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const showNotice = (title, desc) => {
    setDialog({type: 'info', title, desc, onConfirm: () => setDialog(null)})
  }

  const startKakao = () => {
    if (isLoading) return

    setIsLoading(true)
    dispatch(kakaoActions.getKakaoConfig())
      .unwrap()
      .then((response) => {
        const config = response.data || {}
        if (config.enabled && config.authorizeUrl) {
          storage.remove(KAKAO_SIGNUP_KEY)
          window.location.href = config.authorizeUrl
        } else {
          showNotice('카카오 로그인은 준비 중입니다.', '아이디와 패스워드로 로그인해 주세요.')
          setIsLoading(false)
        }
      })
      .catch((e) => {
        const {message} = getErrorInfo(e, '잠시 후 다시 시도해주세요.')
        showNotice('카카오 로그인을 시작하지 못했습니다.', message)
        setIsLoading(false)
      })
  }

  const leaveKakao = () => {
    storage.remove(KAKAO_SIGNUP_KEY)
    window.location.replace('/login')
  }

  return {startKakao, leaveKakao, dialog, isLoading}
}
