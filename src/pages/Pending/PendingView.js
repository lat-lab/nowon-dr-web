import React from 'react'
import classNames from 'classnames'
import {Button, Icon} from 'react-xg-ui'
import {useLogout, getErrorInfo} from '../../helpers'
import {PageHead} from '../../components'
import {USER_STATUS} from '../../const'

import {useDispatch} from 'react-redux'
import {authActions} from '../../actions/auth.action'

import './Pending.scss'

// 가입 확인 중 / 반려 안내. "다시 확인"으로 내 정보를 다시 읽어 승인되었으면 AppView 가 평소 화면으로 바꾼다
function PendingView({loginUserInfo}) {
  const dispatch = useDispatch()
  const logout = useLogout('/login')

  const [result, setResult] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const isRejected = loginUserInfo.statusCode === USER_STATUS.REJECTED

  const recheck = () => {
    if (isLoading) return
    setIsLoading(true)
    setResult(null)
    dispatch(authActions.getUserInfo())
      .unwrap()
      .then((response) => {
        const statusCode = response.data && response.data.statusCode
        if (statusCode === USER_STATUS.PENDING) {
          setResult({type: 'notice', message: '아직 확인 중입니다. 잠시 후 다시 확인해 주세요.'})
        }
      })
      .catch((e) => {
        const {message} = getErrorInfo(e, '확인하지 못했습니다. 잠시 후 다시 시도해주세요.')
        setResult({type: 'error', message})
      })
      .finally(() => setIsLoading(false))
  }

  const dongHo = loginUserInfo.dong ? `${loginUserInfo.dong}동 ${loginUserInfo.ho}호` : '-'

  return (
    <>
      <PageHead title={isRejected ? '가입 반려' : '가입 확인 중'} />

      <div className="app_body pending_container mobile_form flex_column flex_grow">
        <div className={classNames('status_circle flex center', {rejected: isRejected})}>
          {isRejected ? (
            <Icon id="warning" width={38} height={38} fill="#d99e00" />
          ) : (
            <Icon id="timer24" viewBox="0 0 24 24" width={38} height={38} fill="#12895f" />
          )}
        </div>
        <div>
          <h1 className="pending_title" id="pending_title">
            {isRejected ? '가입이 반려되었습니다' : '가입 확인 중입니다'}
          </h1>
          <p className="pending_desc">
            {isRejected
              ? '관리사무소에서 가입 신청을 반려했습니다.\n아래 사유를 확인하고 관리사무소에 문의해 주세요.'
              : '관리사무소에서 가입 정보를 확인하고 있습니다.\n확인이 끝나면 서비스를 이용할 수 있습니다.'}
          </p>
        </div>

        <div className="card info_card">
          <div className="info_row flex flex_space_between">
            <span>이름</span>
            <b id="pending_user">{loginUserInfo.userName || '-'}</b>
          </div>
          <div className="info_row flex flex_space_between">
            <span>동·호수</span>
            <b id="pending_dong_ho">{dongHo}</b>
          </div>
          {loginUserInfo.siteName && (
            <div className="info_row flex flex_space_between">
              <span>아파트</span>
              <b>{loginUserInfo.siteName}</b>
            </div>
          )}
        </div>

        {isRejected && (
          <div className="card reject_card">
            <p className="reject_title">반려 사유</p>
            <p className="reject_reason" id="pending_reject_reason">
              {loginUserInfo.rejectReason || '-'}
            </p>
          </div>
        )}

        {result && (
          <span className={result.type === 'error' ? 'is_error_alert' : 'is_notice_alert'}>{result.message}</span>
        )}

        <div className="flex_grow" />
        <Button type="primary" size="lg" viewType="mobile" onClick={recheck} disabled={isLoading}>
          다시 확인
        </Button>
        <Button type="line" size="lg" viewType="mobile" onClick={logout}>
          로그아웃
        </Button>
      </div>
    </>
  )
}

export default PendingView
