import React from 'react'
import {map} from 'lodash-es'
import {Button, Input, Icon} from 'react-xg-ui'
import {formatNumber, formatWon, formatDate, formatTime, getErrorInfo} from '../../helpers'
import {AdminTable, Pagination, StatusBadge, AdminModal} from '../../components'
import {TitleRight} from '../Admin'
import {HISTORY_LIMIT, PARTICIPANT_LIMIT, STATUS_KIND} from './const'
import DispatchModal from './DispatchModal'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminEvent.scss'

const hasValue = (value) => value !== null && value !== undefined
// '2026.09.29 13:00~13:30'
const eventTime = (event) =>
  `${formatDate(event.startDateTime)} ${formatTime(event.startDateTime)}~${formatTime(event.endDateTime)}`
// 소수 첫째 자리까지 그대로 (예: 17.0 kWh)
const fixed1 = (value) => (hasValue(value) ? Number(value).toFixed(1) : '-')
const dongHo = (row) => (row.dong ? `${row.dong}동 ${row.ho}호` : '-')

// 항목 이름 + 값 (예정·진행 이벤트 줄)
function Field({label, value}) {
  return (
    <div className="field">
      <p className="k">{label}</p>
      <p className="v">{value}</p>
    </div>
  )
}

// 요약 칸 (이벤트별 참여자 리스트 위)
function Mini({label, value, sub}) {
  return (
    <div className="mini flex flex_space_between flex_vertical_center">
      <span>{label}</span>
      <b>
        {value}
        {sub && <small>{sub}</small>}
      </b>
    </div>
  )
}

// 운영자 이벤트 관리 (REQ-15-01): 수동 발령·발령 취소, 이벤트 이력, 이벤트별 참여자 리스트
function AdminEventView(props) {
  const dispatch = useDispatch()

  const [data, setData] = React.useState(null) // {active, history: {result, total}}
  const [historyPage, setHistoryPage] = React.useState(0)
  const [selectedEventId, setSelectedEventId] = React.useState(null)
  const [participants, setParticipants] = React.useState(null) // {event, householdCount, guideCount, result, total}
  const [participantPage, setParticipantPage] = React.useState(0)

  const [isShowDispatch, setIsShowDispatch] = React.useState(false)
  const [cancelEvent, setCancelEvent] = React.useState(null)
  const [cancelReason, setCancelReason] = React.useState('')
  const [cancelError, setCancelError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const getParticipants = (eventId, nextPage) =>
    dispatch(adminActions.getEventParticipants({eventId, page: nextPage, limit: PARTICIPANT_LIMIT}))
      .unwrap()
      .then((response) => {
        setParticipants(response.data)
        setParticipantPage(nextPage)
      })
      .catch(() => setParticipants(null))

  const selectEvent = (eventId) => {
    setSelectedEventId(eventId)
    if (eventId) getParticipants(eventId, 0)
    else setParticipants(null)
  }

  // 이벤트 목록. keepSelected: 고른 이벤트가 이 페이지에 그대로 있으면 유지하고, 없으면 첫 행을 고른다
  const getEvents = (nextPage, keepSelected = false) =>
    dispatch(adminActions.getEvents({page: nextPage, limit: HISTORY_LIMIT}))
      .unwrap()
      .then((response) => {
        const result = response.data
        setData(result)
        setHistoryPage(nextPage)
        const rows = result.history?.result || []
        const isKept = keepSelected && rows.some((row) => row.eventId === selectedEventId)
        selectEvent(isKept ? selectedEventId : rows.length ? rows[0].eventId : null)
      })
      .catch(() => {})

  React.useEffect(() => {
    getEvents(0)
  }, [])

  const active = data?.active || []
  const history = data?.history || {result: [], total: 0}

  const openCancel = (event) => {
    setCancelReason('')
    setCancelError(null)
    setCancelEvent(event)
  }

  // 발령 취소 (시작 전까지만)
  const confirmCancel = () => {
    if (isLoading) return
    if (!cancelReason.trim()) {
      setCancelError('취소 사유를 입력해주세요.')
      return
    }
    setIsLoading(true)
    setCancelError(null)
    dispatch(adminActions.postEventCancel({eventId: cancelEvent.eventId, cancelReason: cancelReason.trim()}))
      .unwrap()
      .then(() => {
        setCancelEvent(null)
        getEvents(0)
      })
      .catch((e) => setCancelError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const historyHeaders = [
    {key: 'eventId', title: '차수', width: '5%', render: (row) => `${row.eventId}차`},
    {key: 'eventTime', title: '이벤트 일시', width: '17%', render: eventTime},
    {key: 'targetReductionKw', title: '감축 목표량', render: (row) => `${formatNumber(row.targetReductionKw)} kW`},
    {key: 'unitPrice', title: '1kWh당 단가', render: (row) => `${formatWon(row.unitPrice)}원`},
    {
      key: 'participantCount',
      title: '참여자 수',
      render: (row) =>
        row.eventStatusCode === 'CANCELED' ? '-' : `${formatNumber(row.participantCount || 0, 0)}세대`,
    },
    {
      key: 'reductionKwh',
      title: '감축량',
      render: (row) => (hasValue(row.reductionKwh) ? `${fixed1(row.reductionKwh)} kWh` : '-'),
    },
    {
      key: 'settlementAmount',
      title: '정산 총액',
      render: (row) =>
        row.eventStatusCode === 'CANCELED'
          ? '0원'
          : hasValue(row.settlementAmount)
            ? `${formatWon(row.settlementAmount)}원`
            : '-',
    },
    {
      key: 'perCredit',
      title: '세대당 지급',
      render: (row) =>
        row.eventStatusCode !== 'CANCELED' && hasValue(row.perCredit) ? `${formatWon(row.perCredit)}원` : '-',
    },
    {
      key: 'eventStatusName',
      title: '이벤트 상태',
      render: (row) => (
        <StatusBadge kind={STATUS_KIND[row.eventStatusCode] || 'off'}>{row.eventStatusName}</StatusBadge>
      ),
    },
    {key: 'cancelReason', title: '취소 사유', width: '16%'},
  ]

  const guideCount = participants?.guideCount || 0
  const participantHeaders = [
    {key: 'householdName', title: '세대주'},
    {key: 'dongHo', title: '동·호수', render: dongHo},
    {
      key: 'participatedAt',
      title: '참여 일시',
      render: (row) => `${formatDate(row.participatedAt)} ${formatTime(row.participatedAt)}`,
    },
    {key: 'checkedCount', title: '실천 확인', render: (row) => `${row.checkedCount || 0}/${guideCount}`},
    {
      key: 'totalParticipationCount',
      title: '총 참여 횟수',
      render: (row) => `${formatNumber(row.totalParticipationCount || 0, 0)}회`,
    },
    {
      key: 'participationRate',
      title: '참여율',
      render: (row) => (hasValue(row.participationRate) ? `${formatNumber(row.participationRate, 0)}%` : '-'),
    },
  ]

  const selected = participants?.event
  const isSelectedCanceled = selected?.eventStatusCode === 'CANCELED'

  return (
    <div className="admin_event_container flex_column gap_16">
      <TitleRight>
        <Button type="primary" size="md" className="btn_dispatch" onClick={() => setIsShowDispatch(true)}>
          <Icon id="add" width={20} height={20} fill="#ffffff" />
          수동 발령
        </Button>
      </TitleRight>

      {/* 예정·진행 이벤트 */}
      <div className="box shadow pad active_box">
        <p className="sec">예정·진행 이벤트</p>
        {data && active.length === 0 && <p className="active_empty">예정되거나 진행 중인 이벤트가 없습니다.</p>}
        {map(active, (event) => (
          <div className="active_row flex flex_vertical_center" key={event.eventId}>
            <StatusBadge kind={STATUS_KIND[event.eventStatusCode]}>{event.eventStatusName}</StatusBadge>
            <Field label="차수" value={`${event.eventId}차`} />
            <Field label="이벤트 건물" value={event.siteName} />
            <Field label="이벤트 일시" value={eventTime(event)} />
            <Field label="감축 목표량" value={`${formatNumber(event.targetReductionKw)} kW`} />
            <Field label="1kWh당 단가" value={`${formatWon(event.unitPrice)}원`} />
            <Field label="기준부하" value={`${formatNumber(event.cblKw)} kW`} />
            <Field label="목표 수요전력" value={`${formatNumber(event.targetDemandKw)} kW`} />
            <Field label="예정 정산금" value={`${formatWon(event.expectedSettlementAmount)}원`} />
            <Field label="참여 신청" value={`${formatNumber(event.participantCount || 0, 0)}세대`} />
            <div className="flex_grow" />
            {event.eventStatusCode === 'PLANNED' && (
              <Button type="line" size="md" className="btn_cancel" onClick={() => openCancel(event)}>
                발령 취소
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* 이벤트 이력 */}
      <div className="box shadow table_box">
        <p className="sec">
          이벤트 이력<small>종료된 이벤트</small>
        </p>
        <AdminTable
          headers={historyHeaders}
          rows={data ? history.result : null}
          rowKey="eventId"
          selectedKey={selectedEventId}
          onClickRow={(row) => selectEvent(row.eventId)}
          emptyText="종료된 이벤트가 없습니다."
        />
        {history.total > HISTORY_LIMIT && (
          <Pagination page={historyPage} total={history.total} limit={HISTORY_LIMIT} onChange={(page) => getEvents(page)} />
        )}
      </div>

      {/* 이벤트별 참여자 리스트 */}
      <div className="box shadow table_box">
        <p className="sec participant_title">
          이벤트별 참여자 리스트
          {selected && (
            <small>
              {selected.eventId}차 · {eventTime(selected)}
            </small>
          )}
        </p>
        {selected && (
          <div className="grid mini_wrap">
            <Mini label="감축 목표량" value={`${formatNumber(selected.targetReductionKw)} kW`} />
            <Mini
              label="감축량"
              value={hasValue(selected.reductionKwh) ? `${fixed1(selected.reductionKwh)} kWh` : '-'}
              sub={hasValue(selected.reductionKw) ? `평균 ${formatNumber(selected.reductionKw)} kW` : null}
            />
            <Mini
              label="참여자 수"
              value={
                isSelectedCanceled
                  ? '-'
                  : `${formatNumber(selected.participantCount || 0, 0)} / ${formatNumber(participants.householdCount, 0)}세대`
              }
            />
            <Mini
              label="정산 총액"
              value={
                isSelectedCanceled
                  ? '0원'
                  : hasValue(selected.settlementAmount)
                    ? `${formatWon(selected.settlementAmount)}원`
                    : '-'
              }
              sub={!isSelectedCanceled && hasValue(selected.perCredit) ? `세대당 ${formatWon(selected.perCredit)}원` : null}
            />
          </div>
        )}
        <AdminTable
          headers={participantHeaders}
          rows={participants ? participants.result : data ? [] : null}
          emptyText={selected ? '참여한 세대가 없습니다.' : '이벤트를 선택하면 참여자가 표시됩니다.'}
        />
        <Pagination
          page={participantPage}
          total={participants?.total}
          limit={PARTICIPANT_LIMIT}
          onChange={(page) => getParticipants(selectedEventId, page)}
        />
      </div>

      {/* 수동 발령 창 */}
      <DispatchModal
        isShow={isShowDispatch}
        onClose={() => setIsShowDispatch(false)}
        onDispatched={() => {
          setIsShowDispatch(false)
          getEvents(historyPage, true)
        }}
      />

      {/* 발령 취소 창 */}
      <AdminModal
        isShow={!!cancelEvent}
        title="발령 취소"
        error={cancelError}
        onConfirm={confirmCancel}
        onClose={() => !isLoading && setCancelEvent(null)}>
        {cancelEvent && (
          <>
            <div className="note">
              <div className="kv">
                <span>이벤트</span>
                <b>
                  {cancelEvent.eventId}차 · {cancelEvent.siteName}
                </b>
              </div>
              <div className="kv">
                <span>이벤트 일시</span>
                <b>{eventTime(cancelEvent)}</b>
              </div>
              <div className="kv">
                <span>감축 목표량</span>
                <b>{formatNumber(cancelEvent.targetReductionKw)} kW</b>
              </div>
            </div>
            <Input
              id="cancelReason"
              size="lg"
              label="취소 사유"
              placeholder="취소 사유를 입력하세요."
              value={cancelReason}
              onChange={({value}) => setCancelReason(value || '')}
            />
            <p className="hint">취소하면 가입 세대에 취소 알림이 발송됩니다.</p>
          </>
        )}
      </AdminModal>
    </div>
  )
}

export default AdminEventView
