import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Input, Button, Checkbox, Icon} from 'react-xg-ui'
import {encryptPassword, formatWon, getErrorInfo} from '../../helpers'
import {PageHead, NoticeDialog} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {authActions} from '../../actions/auth.action'
import {creditActions} from '../../actions/credit.action'
import {settingsActions} from '../../actions/settings.action'

import './Withdraw.scss'

// 서버 오류 코드: 비밀번호 불일치
const ERROR_INVALID_CURRENT_PASSWD = 'E0105'
// 카카오로 가입한 계정은 비밀번호 없이 탈퇴한다
const LOGIN_TYPE_KAKAO = 'KAKAO'

// 회원 탈퇴 (REQ-02-03): 안내 확인 + 비밀번호 확인 뒤 탈퇴. 탈퇴하면 로그인 화면으로 간다
function WithdrawView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const {credits} = useSelector((state) => {
    return state['credit.action']
  }, shallowEqual)
  const {settings} = useSelector((state) => {
    return state['settings.action']
  }, shallowEqual)

  const [isConfirmed, setIsConfirmed] = React.useState(false)
  const [pwd, setPwd] = React.useState('')
  const [isError, setIsError] = React.useState({})
  const [errorMessage, setErrorMessage] = React.useState(null)
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const isKakao = settings?.loginTypeCode === LOGIN_TYPE_KAKAO

  React.useEffect(() => {
    dispatch(creditActions.getCredits())
    if (!settings) dispatch(settingsActions.getSettings())
  }, [])

  const withdraw = () => {
    if (isLoading) return
    setErrorMessage(null)

    const error = {}
    if (!isConfirmed) error.confirm = '안내 사항을 확인해주세요'
    if (!isKakao && !pwd) error.pwd = '비밀번호를 입력해주세요'
    setIsError(error)
    if (Object.keys(error).length > 0) return

    setIsLoading(true)
    dispatch(authActions.postWithdraw(isKakao ? {} : {pwd: encryptPassword(pwd)}))
      .unwrap()
      .then(() => {
        setDialog({
          type: 'success',
          title: '탈퇴되었습니다',
          desc: '그동안 이용해 주셔서 감사합니다.',
          onConfirm: () => {
            window.location.href = '/login'
          },
        })
      })
      .catch((e) => {
        const {code, message} = getErrorInfo(e, '탈퇴하지 못했습니다. 잠시 후 다시 시도해주세요.')
        if (code === ERROR_INVALID_CURRENT_PASSWD) setIsError({pwd: '비밀번호가 올바르지 않습니다'})
        else setErrorMessage(message)
      })
      .finally(() => setIsLoading(false))
  }

  return (
    <>
      <PageHead title="회원 탈퇴" onBack={() => navigate('/settings')} />

      <div className="app_body withdraw_container mobile_form flex_column flex_grow">
        <div className="card warning_card">
          <div className="flex flex_vertical_center gap_10">
            <Icon id="warning" width={22} height={22} fill="#d99e00" />
            <p className="warning_title">탈퇴 전에 확인해 주세요</p>
          </div>
          <p className="warning_desc">탈퇴하면 로그인과 절전 캠페인 참여를 할 수 없습니다.</p>
        </div>

        <div className="card credit_card">
          <div className="credit_row flex flex_space_between">
            <span>보유 크레딧</span>
            <b id="withdraw_balance">{formatWon(credits?.balance)}원</b>
          </div>
          <div className="credit_row flex flex_space_between">
            <span>정산 중인 크레딧</span>
            <b id="withdraw_pending">{formatWon(credits?.pendingAmount)}원</b>
          </div>
        </div>

        <div>
          <Checkbox
            id="withdrawConfirm"
            size="lg"
            checked={isConfirmed}
            onChange={(e) => {
              setIsConfirmed(e.target.checked)
              setIsError((state) => ({...state, confirm: false}))
            }}>
            안내 사항을 확인했습니다.
          </Checkbox>
          {isError.confirm && <p className="confirm_error">{isError.confirm}</p>}
        </div>

        {!isKakao && (
          <Input
            id="pwd"
            type="password"
            viewType="mobile"
            size="lg"
            label="비밀번호 확인"
            placeholder="비밀번호를 입력하세요"
            value={pwd}
            isState={isError.pwd ? 'error' : 'default'}
            errorMessage={isError.pwd || ''}
            onChange={({value}) => {
              setPwd(value)
              setIsError((state) => ({...state, pwd: false}))
            }}
            hasHandlePwVisible
            autoComplete="off"
          />
        )}

        {errorMessage && <span className="is_error_alert">{errorMessage}</span>}

        <div className="flex_grow" />
        <Button type="alert" size="lg" viewType="mobile" onClick={withdraw} disabled={isLoading}>
          회원 탈퇴
        </Button>
        <Button type="line" size="lg" viewType="mobile" onClick={() => navigate('/settings')}>
          취소
        </Button>
      </div>

      <NoticeDialog isShow={!!dialog} {...dialog} />
    </>
  )
}

export default WithdrawView
