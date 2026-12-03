import React from 'react'
import {Navigate} from 'react-router-dom'
import {filter, map} from 'lodash-es'
import {Button} from 'react-xg-ui'
import {storage, useSignupForm, useKakaoLogin, getErrorInfo, makePhoneNumber} from '../../helpers'
import {PageHead, SignupFields, TermsAgree, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {kakaoActions, KAKAO_SIGNUP_KEY} from '../../actions/kakao.action'

import './KakaoSignup.scss'

// 서버 오류 코드
const ERROR_SIGNUP_EXPIRED = 'E0111'

// 카카오 가입 (REQ-01-02): 이름·전화번호는 카카오에서 받고, 생년월일과 동·호수만 추가로 입력한다
function KakaoSignupView(props) {
  const dispatch = useDispatch()
  const form = useSignupForm()
  const {leaveKakao} = useKakaoLogin()

  const [kakaoSignup] = React.useState(() => storage.get(KAKAO_SIGNUP_KEY))

  const [errorMessage, setErrorMessage] = React.useState(null)
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  if (!kakaoSignup || !kakaoSignup.signupToken) {
    return <Navigate to="/login" replace />
  }
  if (!kakaoSignup.consented) {
    return <Navigate to="/kakao/consent" replace />
  }

  const profile = kakaoSignup.profile || {}
  const profileRows = [
    {name: '이름', value: profile.userName},
    {name: '전화번호', value: makePhoneNumber(profile.mobileNumber)},
    {name: 'ID (이메일)', value: profile.email},
    {name: '닉네임', value: profile.nickName},
  ]

  const signup = () => {
    if (isLoading) return
    setErrorMessage(null)

    const result = form.validation()
    if (!result.success) return

    // 카카오 정보 수집 동의는 동의 화면에서 이미 받았으므로 함께 보낸다
    const kakaoTermsIds = map(filter(form.allTerms, {termsTypeCode: 'KAKAO'}), 'termsId')
    const param = {
      signupToken: kakaoSignup.signupToken,
      ...result.value,
      agreedTermsIds: [...result.value.agreedTermsIds, ...kakaoTermsIds],
    }

    setIsLoading(true)
    dispatch(kakaoActions.postKakaoSignup(param))
      .unwrap()
      .then(() => {
        window.location.href = '/'
      })
      .catch((e) => {
        const {code, message} = getErrorInfo(e, '가입하지 못했습니다. 잠시 후 다시 시도해주세요.')
        if (code === ERROR_SIGNUP_EXPIRED) {
          setDialog({
            type: 'warning',
            title: '가입 정보가 만료되었습니다',
            desc: '카카오 로그인부터 다시 진행해 주세요.',
            onConfirm: leaveKakao,
          })
        } else {
          setErrorMessage(message)
        }
      })
      .finally(() => setIsLoading(false))
  }

  return (
    <div className="app_container kakao_signup_container flex_column">
      <PageHead title="추가 정보 입력" onBack={leaveKakao} />

      <div className="signup_wrap mobile_form flex_column gap_14">
        <div>
          <h1 className="signup_title">동·호수를 알려 주세요</h1>
          <p className="signup_desc">
            카카오에서 받은 이름과 입력한 생년월일·동·호수가 관리사무소에 사전 등록된 정보와 같으면 바로 가입됩니다.
            다르면 관리사무소 확인 후 이용할 수 있습니다.
          </p>
        </div>

        <div className="profile_card">
          <p className="profile_title">카카오에서 받은 정보</p>
          {map(profileRows, (row) => (
            <div className="profile_row flex flex_space_between" key={row.name}>
              <span>{row.name}</span>
              <b>{row.value || '-'}</b>
            </div>
          ))}
        </div>
        <p className="switch_account">
          내 정보가 아닌가요?
          <a id="kakaoSwitchAccount" onClick={leaveKakao}>
            다른 카카오 계정으로 로그인 ›
          </a>
        </p>

        <SignupFields form={form} />
        <TermsAgree form={form} />

        {errorMessage && <span className="is_error_alert">{errorMessage}</span>}

        <Button type="primary" size="lg" viewType="mobile" onClick={signup} disabled={isLoading}>
          가입 완료
        </Button>
      </div>

      <NoticeDialog isShow={!!dialog} {...dialog} />
    </div>
  )
}

export default KakaoSignupView
