import React from 'react'
import {useNavigate} from 'react-router-dom'
import {map} from 'lodash-es'
import {Button, Checkbox} from 'react-xg-ui'
import {getErrorInfo} from '../../helpers'
import {PageHead, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {kakaoActions} from '../../actions/kakao.action'

import './KakaoConsent.scss'

// 카카오에서 받는 정보 (모두 필수: 세대주 사실 여부 확인 목적)
const CONSENT_ITEMS = [
  {id: 'name', name: '이름'},
  {id: 'email', name: 'ID (이메일)'},
  {id: 'phone', name: '전화번호'},
  {id: 'nickname', name: '닉네임'},
]

// 카카오 정보 수집 동의 (REQ-01-01, REQ-01-02)
//  - 로그인의 "카카오톡 로그인", 회원가입의 "카카오로 간편 가입"이 이 화면으로 온다
//  - 동의하면 카카오 인가 화면으로 넘어간다. 카카오 연결 전에는 "준비 중" 안내만 한다
function KakaoConsentView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [checked, setChecked] = React.useState({})
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const isAllChecked = CONSENT_ITEMS.every((item) => checked[item.id])

  const handleOnCheckAll = (value) => {
    const next = {}
    CONSENT_ITEMS.forEach((item) => {
      next[item.id] = value
    })
    setChecked(next)
  }

  const showNotice = (title, desc) => {
    setDialog({type: 'info', title, desc, onConfirm: () => setDialog(null)})
  }

  const goKakao = () => {
    if (isLoading || !isAllChecked) return

    setIsLoading(true)
    dispatch(kakaoActions.getKakaoConfig())
      .unwrap()
      .then((response) => {
        const config = response.data || {}
        if (config.enabled && config.authorizeUrl) {
          window.location.href = config.authorizeUrl
        } else {
          showNotice('카카오 로그인은 준비 중입니다.', '아이디와 패스워드로 로그인해 주세요.')
        }
      })
      .catch((e) => {
        const {message} = getErrorInfo(e, '잠시 후 다시 시도해주세요.')
        showNotice('카카오 로그인을 시작하지 못했습니다.', message)
      })
      .finally(() => setIsLoading(false))
  }

  return (
    <div className="app_container kakao_consent_container flex_column">
      <PageHead title="정보 수집 동의" onClose={() => navigate(-1)} />

      <div className="consent_wrap mobile_form flex_column">
        <div className="kakao_circle flex center">
          <span className="kakao_bubble" />
        </div>
        <h1 className="consent_title">카카오톡 정보 수집 동의</h1>
        <p className="consent_desc">
          세대주 사실 여부 확인을 위해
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
          수집한 정보는 세대주 사실 여부 확인에만 사용됩니다. 동의하지 않을 경우 카카오톡
          로그인·회원가입이 제한됩니다.
        </p>

        <div className="flex_column gap_10">
          <Button
            type="primary"
            size="lg"
            viewType="mobile"
            onClick={goKakao}
            disabled={!isAllChecked || isLoading}>
            동의하고 계속하기
          </Button>
          <Button type="line" size="lg" viewType="mobile" onClick={() => navigate(-1)}>
            취소
          </Button>
        </div>
      </div>

      <NoticeDialog isShow={!!dialog} {...dialog} />
    </div>
  )
}

export default KakaoConsentView
