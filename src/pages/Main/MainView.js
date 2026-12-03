import React from 'react'
import classNames from 'classnames'
import {map} from 'lodash-es'
import {Button, Checkbox, Icon} from 'react-xg-ui'
import {
  useInterval,
  formatNumber,
  formatKw,
  formatTime,
  formatDate,
  formatMinutes,
  weatherHint,
  getErrorInfo,
} from '../../helpers'
import {PageHead, TabBar, DemandChart, NoticeDialog} from '../../components'
import {SITE_NAME} from '../../const'
import {ERROR_ALREADY_PARTICIPATED, ERROR_HOUSEHOLD_ALREADY_PARTICIPATED, REFRESH_INTERVAL} from './const'
import ProgressiveSheet from './ProgressiveSheet'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {mainActions} from '../../actions/main.action'

import './Main.scss'

const PRIMARY = '#12895f'

const hasValue = (value) => value !== null && value !== undefined

function Tile({label, value, unit, hint}) {
  return (
    <div className="tile">
      <p className="lbl">{label}</p>
      <p className="num">
        {value}
        <span className="unit">{unit}</span>
      </p>
      {hint && <p className="hint">{hint}</p>}
    </div>
  )
}

// 참여자 메인 (REQ-02-01): 평상시 / 절전 캠페인 예정 / 진행중을 구분해서 보여준다
function MainView(props) {
  const dispatch = useDispatch()

  const {main} = useSelector((state) => {
    return state['main.action']
  }, shallowEqual)

  const [isShowSheet, setIsShowSheet] = React.useState(false)
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const getMain = () => dispatch(mainActions.getMain())

  React.useEffect(() => {
    getMain()
  }, [])

  useInterval(getMain, REFRESH_INTERVAL)

  const power = main?.power || {}
  const campaign = main?.campaign || {state: 'NONE'}
  const progressive = power.progressive
  const isPlanned = campaign.state === 'PLANNED'
  const isRunning = campaign.state === 'RUNNING'
  // 참여는 세대 단위. 실천 체크는 누른 사람만 한다
  const isParticipated = !!campaign.participated
  const isParticipatedByMe = !!campaign.participatedByMe
  const joinWindow = `${formatTime(campaign.joinOpenDateTime)}~${formatTime(campaign.joinCloseDateTime)}`

  const showError = (e, defaultMessage) => {
    const {message} = getErrorInfo(e, defaultMessage)
    setDialog({type: 'warning', title: message, onConfirm: () => setDialog(null)})
  }

  const participate = () => {
    if (isLoading || !campaign.eventId) return
    setIsLoading(true)
    dispatch(mainActions.postParticipation(campaign.eventId))
      .unwrap()
      .then(() => getMain())
      .catch((e) => {
        // 이미 참여한 경우(나 또는 같은 세대의 가족)에는 화면만 새로 고친다
        const {code} = getErrorInfo(e)
        if (code === ERROR_ALREADY_PARTICIPATED || code === ERROR_HOUSEHOLD_ALREADY_PARTICIPATED) getMain()
        else showError(e, '참여하지 못했습니다. 잠시 후 다시 시도해주세요.')
      })
      .finally(() => setIsLoading(false))
  }

  const checkGuide = (guideId, checked) => {
    dispatch(mainActions.putGuideCheck({eventId: campaign.eventId, guideId, checked}))
      .unwrap()
      .then(() => getMain())
      .catch((e) => {
        showError(e, '체크하지 못했습니다. 잠시 후 다시 시도해주세요.')
        getMain()
      })
  }

  const joinButtonText = () => {
    if (!(isPlanned || isRunning) || campaign.joinable) return '절전 캠페인 참여하기'
    const now = new Date()
    return new Date(campaign.joinOpenDateTime) > now
      ? `${formatTime(campaign.joinOpenDateTime)}부터 참여할 수 있습니다`
      : `참여가 마감되었습니다 (${formatTime(campaign.joinCloseDateTime)})`
  }

  // 오늘이 아니면 날짜를 앞에 붙인다
  const campaignTime = () => {
    const time = `${formatTime(campaign.startDateTime)}~${formatTime(campaign.endDateTime)}`
    const today = new Date()
    const todayText = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`
    const date = formatDate(campaign.startDateTime)
    return date === todayText ? time : `${date.slice(5)} ${time}`
  }

  const renderCampaignCard = () => {
    if (isRunning) {
      return (
        <div className="card campaign_card running">
          <div className="flex flex_vertical_center gap_12">
            <div className="icbox flex center">
              <Icon id="notification" width={22} height={22} fill="#ffffff" />
            </div>
            <div className="flex_grow">
              <p className="card_title">
                {isParticipated ? '절전 캠페인 참여중입니다.' : '절전 캠페인이 진행 중입니다.'}
              </p>
              <p className="campaign_time">
                {campaignTime()} | {formatMinutes(campaign.minutesToEnd)} 후 종료 예정
              </p>
              <p className="campaign_time">참여 마감 {formatTime(campaign.joinCloseDateTime)}</p>
            </div>
          </div>
          <div className="bar">
            <i style={{width: `${campaign.progressPercent || 0}%`}} />
          </div>
        </div>
      )
    }
    if (isPlanned) {
      return (
        <div className="card campaign_card planned">
          <div className="flex flex_vertical_center gap_12">
            <div className="icbox flex center">
              <Icon id="notification" width={22} height={22} fill="#d99e00" />
            </div>
            <div className="flex_grow">
              <p className="card_title">절전 캠페인 예정</p>
              <p className="campaign_time">
                {campaignTime()} | {formatMinutes(campaign.minutesToStart)} 후 시작
              </p>
            </div>
            <div className="join_window">
              <p className="join_label">참여 가능 시간</p>
              <p className="join_time">{joinWindow}</p>
            </div>
          </div>
          <div className="bar">
            <i style={{width: '5%'}} />
          </div>
        </div>
      )
    }
    return (
      <div className="card campaign_card none flex flex_vertical_center gap_12">
        <div className="icbox flex center">
          <Icon id="notification" width={22} height={22} fill="#8a9a91" />
        </div>
        <p className="card_title">예정된 절전 캠페인이 없습니다.</p>
      </div>
    )
  }

  const renderProgressive = () => {
    if (!progressive) return null
    const hasNext = progressive.nextTier !== null && progressive.nextTier !== undefined

    // 막대 채움 비율: 지난 구간은 가득, 현재 구간은 쓴 만큼, 다음 구간은 비움
    const fill = (tierNo) => {
      if (tierNo < progressive.tier) return 100
      if (tierNo > progressive.tier) return 0
      if (!hasNext) return 100
      const start = progressive.tierStartKwh || 0
      const width = progressive.nextTierStartKwh - start
      if (!(width > 0)) return 50
      return Math.max(4, Math.min(100, ((progressive.perHouseholdKwh - start) / width) * 100))
    }

    return (
      <a className="card progressive_card" id="progressive_card" onClick={() => setIsShowSheet(true)}>
        <div className="flex flex_space_between flex_vertical_center">
          <div>
            <p className="card_title">
              현재 누진 <span className="tier">{progressive.tier}구간</span> 적용 중
            </p>
            <p className="lbl remain">
              {hasNext ? (
                <>
                  {progressive.nextTier}구간까지 <b>{formatNumber(progressive.remainKwh)} kWh</b> 남았어요
                </>
              ) : (
                '가장 높은 구간입니다'
              )}
            </p>
          </div>
          <div className="icbox flex center">
            <Icon id="cash" width={22} height={22} fill={PRIMARY} />
          </div>
        </div>
        <div className="tier_bars flex gap_8">
          {map([1, 2, 3], (tierNo) => (
            <div className="flex_grow" key={tierNo}>
              <div className="bar">
                <i
                  className={classNames({current: tierNo === progressive.tier})}
                  style={{width: `${fill(tierNo)}%`}}
                />
              </div>
              <p className={classNames('tier_name', {on: tierNo === progressive.tier})}>{tierNo}구간</p>
            </div>
          ))}
        </div>
      </a>
    )
  }

  const renderGuide = () => {
    const guides = campaign.guides || []
    const guideCount = campaign.guideCount || guides.length
    const checkedCount = campaign.checkedCount || 0
    return (
      <div className="card guide_card">
        <div className="flex flex_space_between flex_vertical_center">
          <p className="card_title">절전 실천 가이드</p>
          <span className="badge running">캠페인 진행 중</span>
        </div>
        <div className="flex flex_space_between remain_time">
          <span className="lbl">남은 시간</span>
          <b>{formatMinutes(campaign.minutesToEnd)}</b>
        </div>
        <div className="guide_list">
          {map(guides, (guide) => (
            <div className="guide_row flex flex_vertical_center gap_12" key={guide.guideId}>
              <Checkbox
                id={`guide_${guide.guideId}`}
                size="lg"
                checked={!!guide.checked}
                disabled={!isParticipatedByMe}
                onChange={(e) => checkGuide(guide.guideId, e.target.checked)}
              />
              <div className={classNames('flex_grow', {dimmed: !isParticipatedByMe})}>
                <p className="guide_name">{guide.guideName}</p>
                <p className="lbl">{guide.guideDesc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex_space_between check_count">
          실천 항목 확인
          <span>
            {checkedCount} / {guideCount}개
          </span>
        </div>
        <div className="bar">
          <i style={{width: `${guideCount ? (checkedCount / guideCount) * 100 : 0}%`}} />
        </div>
        <p className="lbl guide_note">
          {isParticipatedByMe
            ? '체크는 사용자 실행 확인용이며, 실제 감축실적은 계량값으로 검증합니다.'
            : isParticipated
              ? `${campaign.participantName}님이 우리 세대로 참여 중입니다. 실천 체크는 참여한 분만 할 수 있습니다.`
              : '참여하기를 누르면 실천 항목을 체크할 수 있습니다.'}
        </p>
      </div>
    )
  }

  const chartBand = isRunning
    ? {from: formatTime(campaign.startDateTime), to: formatTime(campaign.endDateTime)}
    : null

  return (
    <>
      <PageHead title={main?.siteName || SITE_NAME} />

      <div className="app_body main_container mobile_form flex_column gap_12 flex_grow">
        {main?.sponsorText && (
          <div className="card sponsor_card flex flex_vertical_center gap_10">
            <span className="badge sponsor">후원</span>
            <p className="sponsor_text flex_grow">{main.sponsorText}</p>
            <span className="badge ad">AD</span>
          </div>
        )}

        {renderCampaignCard()}

        {isRunning ? (
          <>
            {/* 진행 시: 목표 수요전력 = 기준값 − 목표 감축량 */}
            <div className="flex gap_8">
              <Tile label="현재 수요전력" value={formatKw(power.currentDemandKw)} unit="kW" />
              <Tile
                label="목표 수요전력"
                value={formatKw(campaign.targetDemandKw)}
                unit="kW"
                hint={hasValue(campaign.baselineKw) ? `기준 ${formatKw(campaign.baselineKw)}kW` : '기준값 계산 중'}
              />
              <Tile label="감축현황" value={formatKw(campaign.currentReductionKw)} unit="kW" hint="지금 줄이는 전력" />
            </div>
            <div className="flex gap_8">
              <div className="tile estimate">
                <p className="lbl">지금까지 감축량</p>
                <p className="num">
                  {formatKw(campaign.reductionKw)}
                  <span className="unit">kW</span>
                </p>
                <p className="hint">
                  목표 {formatKw(campaign.targetReductionKw)}kW
                  {hasValue(campaign.goalReached) && (campaign.goalReached ? ' · 달성 중' : ' · 미달')}
                </p>
              </div>
              <div className="tile left">
                <p className="lbl">참여 세대</p>
                <p className="num">
                  {formatNumber(campaign.participantCount, 0)}
                  <span className="unit">세대</span>
                </p>
                <p className="hint">세대당 1명 참여</p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* 평상시 및 예정 시 */}
            <div className="flex gap_8">
              <Tile label="현재 수요전력" value={formatKw(power.currentDemandKw)} unit="kW" />
              <Tile label="오늘 최대수요" value={formatKw(power.todayMaxDemandKw)} unit="kW" />
              <Tile label="설비 허용용량" value={formatNumber(power.facilityCapacityKw)} unit="kW" />
            </div>
            <div className="flex gap_8">
              <Tile
                label="날씨"
                value={formatNumber(power.weather?.temperature, 1)}
                unit="℃"
                hint={weatherHint(power.weather)}
              />
              <Tile
                label="오늘의 태양광 발전량"
                value={formatNumber(power.todayPvKwh, 1)}
                unit="kWh"
                hint="오늘 0시부터 지금까지"
              />
            </div>
            {/* 히트펌프 감축전력·전기차 공급전력: 값을 받을 곳이 정해질 때까지 보류한다
            <div className="flex gap_8">
              <Tile
                label="히트펌프 감축전력"
                value={formatNumber(power.heatpumpAvailKw)}
                unit="kW"
                hint="현재 조절 가능한 전력"
              />
              <div className="tile">
                <p className="lbl">전기차 공급전력</p>
                <p className="num ev">
                  {formatNumber(power.evAvailKw)}
                  <span className="unit">kW</span> / {formatNumber(power.evAvailKwh)}
                  <span className="unit">kWh</span>
                </p>
                <p className="hint">현재 방전 가능한 전력</p>
              </div>
            </div>
            */}
          </>
        )}

        <div className="card">
          <p className="card_title">
            현재 수요전력<small>(최근 2시간)</small>
          </p>
          <DemandChart data={power.demandChart} band={chartBand} />
        </div>

        {isRunning ? (
          renderGuide()
        ) : (
          <>
            {renderProgressive()}

            <div className="card">
              <p className="card_title">
                전력피크<small>기본요금 산정 기준</small>
              </p>
              <div className="flex pair">
                <div className="flex_grow">
                  <p className="lbl">기본요금 산정기준</p>
                  <p className="num">
                    {formatKw(power.peak?.billingBasisKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
                <div className="flex_grow">
                  <p className="lbl">이번 달</p>
                  <p className="num">
                    {formatKw(power.peak?.thisMonthKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <p className="card_title">
                기본사용전력<small>오늘 최저 · 평소 기본</small>
              </p>
              <div className="flex pair">
                <div className="flex_grow">
                  <p className="lbl">오늘 최저 전력</p>
                  <p className="num">
                    {formatKw(power.basePower?.todayMinKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
                <div className="flex_grow">
                  <p className="lbl">평소 기본 전력</p>
                  <p className="num">
                    {formatKw(power.basePower?.usualKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 예상 크레딧: 참여만으로 받는 금액(첫 참여 + 연속 참여) */}
        {(isPlanned || isRunning) && hasValue(campaign.expectedCredit) && (
          <p className="lbl credit_note">
            {isParticipated ? '참여 크레딧' : '참여하면 받는 크레딧'} <b>{formatNumber(campaign.expectedCredit, 0)}원</b>
            <br />
            감축 성과금·목표 달성금은 다음 날 02:00에 정산됩니다.
          </p>
        )}

        {isParticipated ? (
          <Button type="primary" size="lg" viewType="mobile" disabled>
            {isParticipatedByMe ? '절전 캠페인 참여완료' : `우리 세대 참여완료 (${campaign.participantName}님)`}
          </Button>
        ) : (
          <Button
            type="primary"
            size="lg"
            viewType="mobile"
            disabled={!(isPlanned || isRunning) || !campaign.joinable || isLoading}
            onClick={participate}>
            {joinButtonText()}
          </Button>
        )}
      </div>

      <TabBar selectedTabId="home" />

      <ProgressiveSheet isShow={isShowSheet} progressive={progressive} onClose={() => setIsShowSheet(false)} />
      <NoticeDialog isShow={!!dialog} {...dialog} />
    </>
  )
}

export default MainView
