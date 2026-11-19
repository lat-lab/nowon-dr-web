import React from 'react'
import {map} from 'lodash-es'
import {Icon} from 'react-xg-ui'
import {formatWon, formatDate} from '../../helpers'
import {PageHead, TabBar} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {creditActions} from '../../actions/credit.action'

import './Credit.scss'

const PRIMARY = '#12895f'

// 크레딧 종류별 아이콘
const CREDIT_ICON = {
  SAVING: {id: 'bulb24', is24: true}, // 절감 성공
  STREAK: {id: 'star24', is24: true}, // 연속 참여금
  FIRST: {id: 'crown24', is24: true}, // 첫 참여금
  SIGNUP: {id: 'personAdd'}, // 회원가입
}
// 지급 대기 상태
const STATUS_WAITING = 'WAITING'

function CreditIcon({typeCode, fill = PRIMARY}) {
  const icon = CREDIT_ICON[typeCode] || CREDIT_ICON.SAVING
  return <Icon id={icon.id} {...(icon.is24 && {viewBox: '0 0 24 24'})} width={22} height={22} fill={fill} />
}

// 크레딧 (REQ-02-02): 보유 크레딧, 정산 예정, 적립 내역
function CreditView(props) {
  const dispatch = useDispatch()

  const {credits} = useSelector((state) => {
    return state['credit.action']
  }, shallowEqual)

  React.useEffect(() => {
    dispatch(creditActions.getCredits())
  }, [])

  const pending = credits?.pending || []
  const history = credits?.history || []

  return (
    <>
      <PageHead title="크레딧" />

      <div className="app_body credit_container flex_column gap_12 flex_grow">
        <div className="card balance_card">
          <p className="balance_label">보유 크레딧</p>
          <p className="balance" id="credit_balance">
            {formatWon(credits?.balance)}
            <span className="unit">원</span>
          </p>
          <div className="expected flex flex_space_between">
            정산 후 보유 크레딧
            <b id="credit_expected">{formatWon(credits?.expectedBalance)}원</b>
          </div>
        </div>

        <p className="section_title">정산 예정</p>
        {pending.length === 0 ? (
          <div className="card empty_text">정산 중인 크레딧이 없습니다.</div>
        ) : (
          <div className="card list_card pending_list">
            {map(pending, (item) => (
              <div className="list_row flex flex_vertical_center gap_12" key={item.creditId}>
                <div className="icbox amber flex center">
                  <Icon id="timer24" viewBox="0 0 24 24" width={22} height={22} fill="#d99e00" />
                </div>
                <div className="flex_grow">
                  <p className="credit_name">{item.creditTypeName}</p>
                  <p className="lbl">{formatDate(item.creditDate)}</p>
                </div>
                <span className="badge settling">{item.creditStatusName}</span>
                <b className="amount amber">+{formatWon(item.creditAmount)}원</b>
              </div>
            ))}
          </div>
        )}

        <p className="section_title">적립 내역</p>
        {history.length === 0 ? (
          <div className="card empty_text">적립 내역이 없습니다.</div>
        ) : (
          <div className="card list_card history_list">
            {map(history, (item) => (
              <div className="list_row flex flex_vertical_center gap_12" key={item.creditId}>
                <div className="icbox flex center">
                  <CreditIcon typeCode={item.creditTypeCode} />
                </div>
                <div className="flex_grow">
                  <p className="credit_name">{item.creditTypeName}</p>
                  <p className="lbl">
                    {formatDate(item.creditDate)}
                    {item.creditStatusCode === STATUS_WAITING && ` · ${item.creditStatusName}`}
                  </p>
                </div>
                <b className="amount">+{formatWon(item.creditAmount)}원</b>
              </div>
            ))}
          </div>
        )}
      </div>

      <TabBar selectedTabId="credit" />
    </>
  )
}

export default CreditView
