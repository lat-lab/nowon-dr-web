import React from 'react'
import {Navigate, useNavigate} from 'react-router-dom'
import {filter, map} from 'lodash-es'
import {Button} from 'react-xg-ui'
import {storage, useSignupForm, getErrorInfo, makePhoneNumber} from '../../helpers'
import {PageHead, SignupFields, TermsAgree, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {kakaoActions, KAKAO_SIGNUP_KEY} from '../../actions/kakao.action'

import './KakaoSignup.scss'

// 서버 오류 코드
const ERROR_NOT_MATCHED = 'E0101' // 거주자 명단 불일치
const ERROR_ALREADY_JOINED = 'E0102' // 이미 가입된 세대
const ERROR_SIGNUP_EXPIRED = 'E0111' // 카카오 가입 정보 만료

// 카카오 가입 (REQ-01-02): 이름·전화번호는 카카오에서 받고, 동·호수와 연령대만 추가로 입력한다
function KakaoSignupView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const form = useSignupForm()

  // 카카오 콜백에서 담아 둔 임시 정보 {signupToken, profile}
  const [kakaoSignup] = React.useState(() => storage.get(KAKAO_SIGNUP_KEY))

  const [errorMessage, setErrorMessage] = React.useState(null)
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  if (!kakaoSignup || !kakaoSignup.signupToken) {
    return <Navigate to="/login" replace />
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
        if (code === ERROR_NOT_MATCHED) {
          setDialog({
            type: 'warning',
            title: '거주자 명단과 일치하지 않습니다',
            desc: '카카오에 등록된 이름·전화번호와 선택한 동·호수를 다시 확인해 주세요.\n정보가 맞다면 관리사무소에 문의해 주세요.',
            onConfirm: () => setDialog(null),
          })
        } else if (code === ERROR_ALREADY_JOINED) {
          setDialog({
            type: 'warning',
            title: '이미 가입된 세대입니다',
            desc: '한 세대에는 계정 하나만 만들 수 있습니다.\n가입한 적이 없다면 관리사무소에 문의해 주세요.',
            onConfirm: () => setDialog(null),
          })
        } else if (code === ERROR_SIGNUP_EXPIRED) {
          setDialog({
            type: 'warning',
            title: '가입 정보가 만료되었습니다',
            desc: '카카오 로그인부터 다시 진행해 주세요.',
            onConfirm: () => {
              storage.remove(KAKAO_SIGNUP_KEY)
              navigate('/login', {replace: true})
            },
          })
        } else {
          setErrorMessage(message)
        }
      })
      .finally(() => setIsLoading(false))
  }

  return (
    <div className="app_container kakao_signup_container flex_column">
      <PageHead title="추가 정보 입력" onBack={() => navigate('/login')} />

      <div className="signup_wrap mobile_form flex_column gap_14">
        <div>
          <h1 className="signup_title">동·호수를 알려 주세요</h1>
          <p className="signup_desc">
            카카오에서 받은 이름·전화번호와 동·호수를 거주자 명단과 대조합니다.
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
