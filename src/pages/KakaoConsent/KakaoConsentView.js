import React from 'react'
import {Navigate, useNavigate} from 'react-router-dom'
import {map} from 'lodash-es'
import {Button, Checkbox} from 'react-xg-ui'
import {storage, useKakaoLogin} from '../../helpers'
import {PageHead} from '../../components'

import {KAKAO_SIGNUP_KEY} from '../../actions/kakao.action'

import './KakaoConsent.scss'

// 카카오에서 받는 정보 (모두 필수)
const CONSENT_ITEMS = [
  {id: 'name', name: '이름'},
  {id: 'email', name: 'ID (이메일)'},
  {id: 'phone', name: '전화번호'},
  {id: 'nickname', name: '닉네임'},
]

// 카카오 정보 수집 동의 (REQ-01-01, REQ-01-02): 카카오 로그인 뒤 아직 가입하지 않은 사람에게만 나온다
function KakaoConsentView(props) {
  const navigate = useNavigate()
  const {leaveKakao} = useKakaoLogin()

  // 카카오 콜백에서 담아 둔 가입 임시 정보 {signupToken, profile}
  const [kakaoSignup] = React.useState(() => storage.get(KAKAO_SIGNUP_KEY))
  const [checked, setChecked] = React.useState({})

  const isAllChecked = CONSENT_ITEMS.every((item) => checked[item.id])

  const handleOnCheckAll = (value) => {
    const next = {}
    CONSENT_ITEMS.forEach((item) => {
      next[item.id] = value
    })
    setChecked(next)
  }

  if (!kakaoSignup || !kakaoSignup.signupToken) {
    return <Navigate to="/login" replace />
  }

  const agree = () => {
    if (!isAllChecked) return
    storage.set(KAKAO_SIGNUP_KEY, {...kakaoSignup, consented: true})
    navigate('/kakao/signup', {replace: true})
  }

  const cancel = leaveKakao

  return (
    <div className="app_container kakao_consent_container flex_column">
      <PageHead title="정보 수집 동의" onClose={cancel} />

      <div className="consent_wrap mobile_form flex_column">
        <div className="kakao_circle flex center">
          <span className="kakao_bubble" />
        </div>
        <h1 className="consent_title">카카오톡 정보 수집 동의</h1>
        <p className="consent_desc">
          입주 여부 확인을 위해
          <br />
          아래 정보를 수집합니다.
        </p>

        <div className="consent_all">
          <Checkbox
            id="consentAll"
            size="lg"
            checked={isAllChecked}
            onChange={(e) => handleOnCheckAll(e.target.checked)}>
            전체 동의
          </Checkbox>
        </div>
        {map(CONSENT_ITEMS, (item) => (
          <div className="consent_row flex flex_space_between flex_vertical_center" key={item.id}>
            <Checkbox
              id={`consent_${item.id}`}
              size="lg"
              checked={!!checked[item.id]}
              onChange={(e) => setChecked((state) => ({...state, [item.id]: e.target.checked}))}>
              {item.name}
            </Checkbox>
            <span className="required">(필수)</span>
          </div>
        ))}

        <p className="consent_note">
          수집한 정보는 입주 여부 확인에만 사용됩니다. 동의하지 않을 경우 카카오톡
          로그인·회원가입이 제한됩니다.
        </p>

        <div className="flex_column gap_10">
          <Button
            type="primary"
            size="lg"
            viewType="mobile"
            onClick={agree}
            disabled={!isAllChecked}>
            동의하고 계속하기
          </Button>
          <Button type="line" size="lg" viewType="mobile" onClick={cancel}>
            취소
          </Button>
        </div>
      </div>
    </div>
  )
}

export default KakaoConsentView
