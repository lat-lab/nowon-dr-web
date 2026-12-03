import React from 'react'
import ReactDOM from 'react-dom'
import classNames from 'classnames'
import {filter, find, map} from 'lodash-es'
import {formatKw} from '../../helpers'
import {TARGET_RATE_SEASONS} from './const'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

const TIP_WIDTH = 400
// 위쪽에 이만큼 자리가 없으면 아이콘 아래로 연다 (도움말의 대략 높이)
const TIP_HEIGHT = 320
const EDGE = 12
const GAP = 12
// 아이콘에서 도움말로 마우스를 옮기는 동안 닫히지 않게 기다리는 시간
const CLOSE_DELAY = 200

const round2 = (value) => Math.round(value * 100) / 100

// 감축 목표량 도움말 (수동 발령 창): 권장 감축률(%)을 예상 기준수요(최근 평일 같은 시간대 평균)로 kW 로 바꿔 보여준다
//  - 창 안쪽은 스크롤 영역이라 잘리지 않게 body 에 그린다
function TargetHelp({siteUuid, date, startTime, targetKw, onPick}) {
  const dispatch = useDispatch()

  const iconRef = React.useRef(null)
  const tipRef = React.useRef(null)
  const closeTimer = React.useRef(null)

  const [position, setPosition] = React.useState(null) // 열려 있으면 {left, arrowLeft, maxHeight, bottom 또는 top}
  const [isPinned, setIsPinned] = React.useState(false)
  const [baseline, setBaseline] = React.useState(null) // {expectedBaselineKw, dayCount, fromTime, toTime}
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    if (!siteUuid || !startTime) {
      setBaseline(null)
      return
    }
    let isCanceled = false
    setIsLoading(true)
    dispatch(adminActions.getEventExpectedBaseline({siteUuid, startTime}))
      .unwrap()
      .then((response) => !isCanceled && setBaseline(response.data))
      .catch(() => !isCanceled && setBaseline(null))
      .finally(() => !isCanceled && setIsLoading(false))
    return () => {
      isCanceled = true
    }
  }, [siteUuid, startTime])

  const open = () => {
    clearTimeout(closeTimer.current)
    if (!iconRef.current) return
    const rect = iconRef.current.getBoundingClientRect()
    const left = Math.max(EDGE, Math.min(rect.left - 20, window.innerWidth - TIP_WIDTH - EDGE))
    const arrowLeft = rect.left + rect.width / 2 - left - 7
    // 보통은 아이콘 위로, 위쪽 자리가 모자라면 더 넓은 쪽으로 연다. 그래도 모자라면 그 자리만큼만 그리고 안에서 스크롤한다
    const above = rect.top - GAP - EDGE
    const below = window.innerHeight - rect.bottom - GAP - EDGE
    if (above >= TIP_HEIGHT || above >= below) {
      setPosition({left, arrowLeft, maxHeight: above, bottom: window.innerHeight - rect.top + GAP})
    } else {
      setPosition({left, arrowLeft, maxHeight: below, top: rect.bottom + GAP})
    }
  }
  const close = () => {
    clearTimeout(closeTimer.current)
    setPosition(null)
    setIsPinned(false)
  }
  const closeSoon = () => {
    if (isPinned) return
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setPosition(null), CLOSE_DELAY)
  }
  const toggle = () => {
    if (isPinned) {
      close()
      return
    }
    open()
    setIsPinned(true)
  }

  // 바깥을 누르거나 창 크기가 바뀌거나 창 안쪽을 스크롤하면 닫는다 (아이콘과 떨어져 보이지 않게)
  React.useEffect(() => {
    if (!position) return
    const onDown = (e) => {
      if (iconRef.current?.contains(e.target) || tipRef.current?.contains(e.target)) return
      close()
    }
    window.addEventListener('mousedown', onDown)
    const onScroll = (e) => {
      if (tipRef.current?.contains(e.target)) return
      close()
    }
    window.addEventListener('resize', close)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [!!position])

  React.useEffect(() => () => clearTimeout(closeTimer.current), [])

  const month = date ? date.getMonth() + 1 : new Date().getMonth() + 1
  const season = find(TARGET_RATE_SEASONS, (item) => item.months.includes(month))
  const otherSeasons = filter(TARGET_RATE_SEASONS, (item) => item.key !== season.key)
  const baselineKw = baseline?.expectedBaselineKw
  const hasBaseline = baselineKw !== null && baselineKw !== undefined
  const rates = [season.min, (season.min + season.max) / 2, season.max]
  const chips = hasBaseline
    ? map(rates, (rate) => ({rate, kw: round2((baselineKw * rate) / 100)}))
    : []
  const target = Number(String(targetKw ?? '').replace(/,/g, ''))
  // 기준수요가 작으면 여러 칸이 같은 kW 가 된다. 입력값과 같은 칸은 처음 하나만 표시한다
  const selectedRate = find(chips, (chip) => chip.kw > 0 && chip.kw === target)?.rate

  return (
    <>
      <button
        ref={iconRef}
        type="button"
        id="targetHelp"
        className={classNames('target_help_icon', {on: !!position})}
        aria-label="감축 목표량 도움말"
        onMouseEnter={open}
        onMouseLeave={closeSoon}
        onClick={toggle}>
        ?
      </button>
      {position &&
        ReactDOM.createPortal(
          <div
            ref={tipRef}
            className={classNames('target_help_tip', {below: position.top !== undefined})}
            style={{
              left: position.left,
              bottom: position.bottom,
              top: position.top,
              width: TIP_WIDTH,
              maxHeight: position.maxHeight,
            }}
            onMouseEnter={() => clearTimeout(closeTimer.current)}
            onMouseLeave={closeSoon}>
            <div className="body">
              <h3>목표 감축량 정하기</h3>
              <p className="rec">
                {month}월{season.isNamed ? `(${season.name})` : ''} 권장 목표는 기준수요의{' '}
                <b>
                  {season.min}~{season.max}% 이상
                </b>
                입니다.
              </p>
              <div className="base">
                {hasBaseline ? (
                  <>
                    <div className="top">
                      <span>예상 기준수요</span>
                      <b id="expectedBaseline">{formatKw(baselineKw)} kW</b>
                    </div>
                    <p className="src">
                      최근 평일 {baseline.dayCount}일의 {baseline.fromTime}~{baseline.toTime} 평균
                    </p>
                    <div className="chips">
                      {map(chips, (chip) => (
                        <button
                          key={chip.rate}
                          type="button"
                          className={classNames('chip', {sel: chip.rate === selectedRate})}
                          disabled={chip.kw <= 0}
                          onClick={() => onPick(String(chip.kw))}>
                          <small>{chip.rate}%</small>
                          <b>{formatKw(chip.kw)} kW</b>
                        </button>
                      ))}
                    </div>
                    <p className="how">값을 누르면 입력칸에 들어갑니다. 직접 고쳐도 됩니다.</p>
                  </>
                ) : (
                  <>
                    <div className="top">
                      <span>예상 기준수요</span>
                      <b>{isLoading ? '계산 중' : '-'}</b>
                    </div>
                    {!isLoading && (
                      <p className="src">
                        예상 기준수요를 계산할 수 없습니다.
                        {baseline ? ` 최근 평일의 ${baseline.fromTime}~${baseline.toTime} 계측값이 없습니다.` : ''}
                      </p>
                    )}
                  </>
                )}
              </div>
              <p className="season">
                다른 계절:{' '}
                {map(otherSeasons, (item, i) => (
                  <React.Fragment key={item.key}>
                    {i > 0 && ' · '}
                    {item.name}({item.period}){' '}
                    <b>
                      {item.min}~{item.max}%
                    </b>
                  </React.Fragment>
                ))}
              </p>
              <p className="foot">
                · 실제 기준수요는 시작 직전 1시간 평균으로, 캠페인이 시작될 때 정해집니다.
              </p>
            </div>
            <span className="arrow" style={{left: position.arrowLeft}} />
          </div>,
          document.body,
        )}
    </>
  )
}

export default TargetHelp
