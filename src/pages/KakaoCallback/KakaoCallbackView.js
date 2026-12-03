import React from 'react'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {Loader} from 'react-xg-ui'
import {getErrorInfo, useKakaoLogin} from '../../helpers'
import {NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {kakaoActions} from '../../actions/kakao.action'

import './KakaoCallback.scss'

// 카카오 인가 후 돌아오는 화면 (/kakao/callback?code=...): 가입된 계정이면 홈으로, 처음이면 정보 수집 동의 화면으로
function KakaoCallbackView(props) {
  const navigate = useNavigate()
  const {leaveKakao} = useKakaoLogin()
  const dispatch = useDispatch()
  const [searchParams] = useSearchParams()

  const [dialog, setDialog] = React.useState(null)
  const isRequested = React.useRef(false)

  React.useEffect(() => {
    if (isRequested.current) return
    isRequested.current = true

    const code = searchParams.get('code')
    if (!code) {
      navigate('/login', {replace: true})
      return
    }

    dispatch(kakaoActions.postKakaoLogin({code}))
      .unwrap()
      .then((response) => {
        if (response.data && response.data.registered) {
          window.location.href = '/'
        } else {
          navigate('/kakao/consent', {replace: true})
        }
      })
      .catch((e) => {
        const {message} = getErrorInfo(e, '카카오 로그인을 하지 못했습니다. 잠시 후 다시 시도해주세요.')
        setDialog({
          type: 'warning',
          title: '카카오 로그인을 하지 못했습니다',
          desc: message,
          onConfirm: leaveKakao,
        })
      })
  }, [])

  return (
    <div className="app_container kakao_callback_container flex_column center gap_16">
      {!dialog && (
        <>
          <Loader />
          <p className="callback_text">카카오 로그인 중입니다...</p>
        </>
      )}
      <NoticeDialog isShow={!!dialog} {...dialog} />
    </div>
  )
}

export default KakaoCallbackView
