import React from 'react'
import {map} from 'lodash-es'
import {Icon} from 'react-xg-ui'
import {formatWon, formatDate, formatKw} from '../../helpers'
import {PageHead, TabBar} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {creditActions} from '../../actions/credit.action'

import './Credit.scss'

const PRIMARY = '#12895f'

const hasValue = (value) => value !== null && value !== undefined

const CREDIT_ICON = {
  SAVING: {id: 'bulb24', is24: true}, // 아래에 없는 종류 (감축 성과금, 목표 달성금, 연속 목표 달성금)
  STREAK: {id: 'star24', is24: true},
  FIRST: {id: 'crown24', is24: true},
  SIGNUP: {id: 'personAdd'},
}
const STATUS_WAITING = 'WAITING'

function CreditIcon({typeCode, fill = PRIMARY}) {
  const icon = CREDIT_ICON[typeCode] || CREDIT_ICON.SAVING
  return <Icon id={icon.id} {...(icon.is24 && {viewBox: '0 0 24 24'})} width={22} height={22} fill={fill} />
}

// 크레딧 (REQ-02-02)
function CreditView(props) {
  const dispatch = useDispatch()

  const {credits} = useSelector((state) => {
    return state['credit.action']
  }, shallowEqual)

  React.useEffect(() => {
    dispatch(creditActions.getCredits())
  }, [])

  // 끝났지만 정산 전인 캠페인의 예상 금액
  const estimates = credits?.estimates || []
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
        {estimates.length + pending.length === 0 ? (
          <div className="card empty_text">정산 중인 크레딧이 없습니다.</div>
        ) : (
          <div className="card list_card pending_list">
            {map(estimates, (item) => (
              <div className="list_row flex flex_vertical_center gap_12" key={`event_${item.eventId}`}>
                <div className="icbox amber flex center">
                  <Icon id="timer24" viewBox="0 0 24 24" width={22} height={22} fill="#d99e00" />
                </div>
                <div className="flex_grow">
                  <p className="credit_name">절전 캠페인</p>
                  <p className="lbl">{formatDate(item.eventDate)}</p>
                  <p className="lbl">감축량 {hasValue(item.reductionKw) ? `${formatKw(item.reductionKw)} kW` : '집계 중'}</p>
                  <p className="lbl">새벽 2시 정산 후 확정</p>
                </div>
                <span className="badge settling">예상</span>
                <b className="amount amber">
                  {hasValue(item.reductionKw) || item.creditAmount > 0 ? `+${formatWon(item.creditAmount)}원` : '집계 중'}
                </b>
              </div>
            ))}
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
