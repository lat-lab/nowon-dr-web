import React from 'react'
import moment from 'moment'
import {find, map} from 'lodash-es'
import {Input, Select, Datepicker} from 'react-xg-ui'
import {formatNumber, formatMinutes, getErrorInfo} from '../../helpers'
import {AdminModal} from '../../components'
import {TIME_OPTIONS} from './const'
import TargetHelp from './TargetHelp'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

const toNumber = (value) => (value === undefined || value === null || value === '' ? NaN : Number(String(value).replace(/,/g, '')))
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const toTime = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

// 처음 넣어 두는 감축 목표량 (kW). 계측값이 0~3 kW 수준이라 작게 둔다
const DEFAULT_TARGET_KW = '0.3'

// 처음 보여줄 발령 시각: 지금부터 30분 뒤의 다음 15분 단위 시각부터 30분. 오늘 안에 못 끝나면 내일 13:00~13:30
const defaultSchedule = () => {
  const start = moment().add(30, 'minutes')
  start.add((15 - (start.minute() % 15)) % 15, 'minutes').second(0)
  const end = moment(start).add(30, 'minutes')
  if (!start.isSame(moment(), 'day') || !end.isSame(start, 'day')) {
    return {date: moment().add(1, 'day').startOf('day').toDate(), start: '13:00', end: '13:30'}
  }
  return {date: moment(start).startOf('day').toDate(), start: start.format('HH:mm'), end: end.format('HH:mm')}
}

// 수동 발령 창 (REQ-15-01): 평일만, 15분 단위. 차수·기준값·감축량은 서버가 정한다
function DispatchModal({isShow, onClose, onDispatched}) {
  const dispatch = useDispatch()

  const [options, setOptions] = React.useState(null) // {nextEventNo, sites, alarmTargetCount}
  const [site, setSite] = React.useState(null)
  const [date, setDate] = React.useState(null)
  const [startTime, setStartTime] = React.useState(null)
  const [endTime, setEndTime] = React.useState(null)
  const [targetKw, setTargetKw] = React.useState(DEFAULT_TARGET_KW)
  const [error, setError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    if (!isShow) return
    const schedule = defaultSchedule()
    setDate(schedule.date)
    setStartTime(find(TIME_OPTIONS, {value: schedule.start}))
    setEndTime(find(TIME_OPTIONS, {value: schedule.end}))
    setTargetKw(DEFAULT_TARGET_KW)
    setError(null)
    dispatch(adminActions.getEventOptions())
      .unwrap()
      .then((response) => {
        const data = response.data
        setOptions(data)
        const sites = data.sites || []
        setSite(sites.length ? {name: sites[0].siteName, value: sites[0].siteUuid} : null)
      })
      .catch((e) => setError(getErrorInfo(e).message))
  }, [isShow])

  const siteOptions = map(options?.sites, (item) => ({name: item.siteName, value: item.siteUuid}))
  const target = toNumber(targetKw)
  const minutes = startTime && endTime ? toMinutes(endTime.value) - toMinutes(startTime.value) : NaN
  const isValidTime = minutes > 0
  const isValidNumber = target > 0
  // 서버와 같은 규칙: 참여 가능 시간 = 시작 1시간 전(예정 알림)부터 캠페인 시간의 절반까지
  const startMinutes = startTime ? toMinutes(startTime.value) : NaN
  const notifyMinutes = startMinutes - 60
  // 15분·45분 캠페인은 참여 마감이 30초로 끝난다(13:07:30). 다른 화면처럼 분까지만 보여준다
  const joinWindow = isValidTime ? `${toTime(Math.max(0, notifyMinutes))}~${toTime(Math.floor(startMinutes + minutes / 2))}` : '-'
  const notifyAt = date && isValidTime ? moment(date).startOf('day').add(notifyMinutes, 'minutes') : null
  const notifyText = !notifyAt ? '-' : notifyAt.isAfter(moment()) ? `${notifyAt.format('HH:mm')} (시작 1시간 전)` : '발령 즉시'

  const confirm = () => {
    if (isLoading) return
    if (!site || !date || !startTime || !endTime) {
      setError('이벤트 건물, 발령일, 시작·종료 시각을 선택해주세요.')
      return
    }
    if (!isValidTime) {
      setError('종료 시각은 시작 시각보다 늦어야 합니다.')
      return
    }
    if (!isValidNumber) {
      setError('감축 목표량을 0보다 큰 값으로 입력해주세요.')
      return
    }
    const day = moment(date).format('YYYY-MM-DD')
    setIsLoading(true)
    setError(null)
    dispatch(
      adminActions.postEvent({
        siteUuid: site.value,
        startDateTime: `${day}T${startTime.value}:00`,
        endDateTime: `${day}T${endTime.value}:00`,
        targetReductionKw: target,
      }),
    )
      .unwrap()
      .then((response) => onDispatched(response.data))
      .catch((e) => setError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  return (
    <AdminModal
      isShow={isShow}
      title="수동 발령"
      width={520}
      error={error}
      onConfirm={confirm}
      onClose={() => !isLoading && onClose()}>
      <div className="flex gap_12">
        <div className="flex_grow width_0">
          <p className="mlbl">이벤트 차수</p>
          <Input
            id="eventNo"
            size="lg"
            disabled
            value={options?.nextEventNo ? `${options.nextEventNo}차 (자동)` : '자동'}
            onChange={() => {}}
          />
        </div>
        <div className="flex_grow width_0">
          <p className="mlbl">이벤트 건물</p>
          <Select size="lg" options={siteOptions} value={site} onChange={(item) => item && setSite(item)} />
        </div>
      </div>
      <div>
        <p className="mlbl">발령일</p>
        <Datepicker
          size="lg"
          type="day"
          format="yyyy.mm.dd"
          locale="ko"
          date={date || undefined}
          onChange={(value) => setDate(value)}
          style={{width: '100%'}}
        />
      </div>
      <div className="flex gap_12">
        <div className="flex_grow width_0">
          <p className="mlbl">시작 시각</p>
          <Select
            id="startTime"
            size="lg"
            maxRow={6}
            options={TIME_OPTIONS}
            value={startTime}
            onChange={(item) => item && setStartTime(item)}
          />
        </div>
        <div className="flex_grow width_0">
          <p className="mlbl">종료 시각</p>
          <Select
            id="endTime"
            size="lg"
            maxRow={6}
            options={TIME_OPTIONS}
            value={endTime}
            onChange={(item) => item && setEndTime(item)}
          />
        </div>
      </div>
      <div>
        <p className="mlbl flex flex_vertical_center gap_6">
          감축 목표량
          <TargetHelp
            siteUuid={site?.value}
            date={date}
            startTime={startTime?.value}
            targetKw={targetKw}
            onPick={(value) => setTargetKw(value)}
          />
        </p>
        <Input
          id="targetKw"
          size="lg"
          type="decimal"
          roundPosition={2}
          placeholder="감축 목표량"
          value={targetKw}
          onChange={({value}) => setTargetKw(value)}
          hasEndAdornment
          endAdornmentEl={<span className="unit">kW</span>}
        />
      </div>
      <div className="note">
        <div className="kv">
          <span>캠페인 시간</span>
          <b>{isValidTime ? formatMinutes(minutes) : '-'}</b>
        </div>
        <div className="kv">
          <span>참여 가능 시간</span>
          <b>{joinWindow}</b>
        </div>
        <div className="kv">
          <span>예정 알림</span>
          <b>{notifyText}</b>
        </div>
        <div className="kv">
          <span>알림 대상</span>
          <b>
            {options && options.alarmTargetCount !== undefined && options.alarmTargetCount !== null
              ? `알림을 켠 주민 ${formatNumber(options.alarmTargetCount, 0)}명`
              : '-'}
          </b>
        </div>
      </div>
      <p className="hint">
        · 평일만 발령할 수 있고, 시각은 15분 단위로 선택합니다.
        <br />· 기준값(시작 직전 1시간 평균)과 감축량은 시스템이 계산하고, 정산은 다음 날 02:00에 합니다.
        <br />· 캠페인은 세대당 1명만 참여할 수 있습니다.
      </p>
    </AdminModal>
  )
}

export default DispatchModal
