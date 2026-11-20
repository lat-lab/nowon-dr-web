import React from 'react'
import moment from 'moment'
import {find, map} from 'lodash-es'
import {Input, Select, Datepicker} from 'react-xg-ui'
import {formatNumber, formatWon, formatMinutes, getErrorInfo} from '../../helpers'
import {AdminModal} from '../../components'
import {TIME_OPTIONS} from './const'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

const toNumber = (value) => (value === undefined || value === null || value === '' ? NaN : Number(String(value).replace(/,/g, '')))
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))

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

// 수동 발령 창 (REQ-15-01)
//  - 이벤트 차수는 서버가 자동으로 붙인다. 평일만, 15분 단위. 기준부하와 정산 총액은 서버가 계산한다
function DispatchModal({isShow, onClose, onDispatched}) {
  const dispatch = useDispatch()

  const [options, setOptions] = React.useState(null) // {nextEventNo, sites, alarmTargetCount}
  const [site, setSite] = React.useState(null)
  const [date, setDate] = React.useState(null)
  const [startTime, setStartTime] = React.useState(null)
  const [endTime, setEndTime] = React.useState(null)
  const [targetKw, setTargetKw] = React.useState('40')
  const [unitPrice, setUnitPrice] = React.useState('500')
  const [error, setError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  // 창을 열 때마다 입력을 처음 값으로 되돌리고, 차수·건물·알림 대상을 다시 읽는다
  React.useEffect(() => {
    if (!isShow) return
    const schedule = defaultSchedule()
    setDate(schedule.date)
    setStartTime(find(TIME_OPTIONS, {value: schedule.start}))
    setEndTime(find(TIME_OPTIONS, {value: schedule.end}))
    setTargetKw('40')
    setUnitPrice('500')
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
  const price = toNumber(unitPrice)
  const minutes = startTime && endTime ? toMinutes(endTime.value) - toMinutes(startTime.value) : NaN
  const isValidTime = minutes > 0
  const isValidNumber = target > 0 && price > 0
  const hours = minutes / 60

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
      setError('감축 목표량과 1kWh당 단가를 0보다 큰 값으로 입력해주세요.')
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
        unitPrice: price,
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
      <div className="flex gap_12">
        <div className="flex_grow width_0">
          <p className="mlbl">감축 목표량</p>
          <Input
            id="targetKw"
            size="lg"
            type="decimal"
            roundPosition={1}
            placeholder="감축 목표량"
            value={targetKw}
            onChange={({value}) => setTargetKw(value)}
            hasEndAdornment
            endAdornmentEl={<span className="unit">kW</span>}
          />
        </div>
        <div className="flex_grow width_0">
          <p className="mlbl">1kWh당 단가</p>
          <Input
            id="unitPrice"
            size="lg"
            type="number"
            placeholder="단가"
            value={unitPrice}
            onChange={({value}) => setUnitPrice(value)}
            hasEndAdornment
            endAdornmentEl={<span className="unit">원</span>}
          />
        </div>
      </div>
      <div className="note">
        <div className="kv">
          <span>캠페인 시간</span>
          <b>{isValidTime ? formatMinutes(minutes) : '-'}</b>
        </div>
        <div className="kv">
          <span>예정 정산금 (목표 달성 시)</span>
          <b>
            {isValidTime && isValidNumber
              ? `${formatNumber(target)} kW × ${formatNumber(hours, 2)}시간 × ${formatWon(price)}원 = ${formatWon(Math.round(target * hours * price))}원`
              : '-'}
          </b>
        </div>
        <div className="kv">
          <span>알림 대상</span>
          <b>
            {options && options.alarmTargetCount !== undefined && options.alarmTargetCount !== null
              ? `가입 ${formatNumber(options.alarmTargetCount, 0)}세대`
              : '-'}
          </b>
        </div>
      </div>
      <p className="hint">
        · 평일만 발령할 수 있고, 시각은 15분 단위로 선택합니다.
        <br />· 기준부하와 정산 총액은 시스템이 계산합니다.
      </p>
    </AdminModal>
  )
}

export default DispatchModal
