import React from 'react'
import classNames from 'classnames'
import {map} from 'lodash-es'
import {Button, Checkbox, Icon} from 'react-xg-ui'
import {
  useInterval,
  formatNumber,
  formatWon,
  formatTime,
  formatDate,
  formatMinutes,
  getErrorInfo,
} from '../../helpers'
import {PageHead, TabBar, DemandChart, NoticeDialog} from '../../components'
import {SITE_NAME} from '../../const'
import {ERROR_ALREADY_PARTICIPATED, REFRESH_INTERVAL} from './const'
import ProgressiveSheet from './ProgressiveSheet'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {mainActions} from '../../actions/main.action'

import './Main.scss'

const PRIMARY = '#12895f'

// 숫자 + 단위 타일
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

  // 60초마다 다시 조회한다
  useInterval(getMain, REFRESH_INTERVAL)

  const power = main?.power || {}
  const campaign = main?.campaign || {state: 'NONE'}
  const progressive = power.progressive
  const isPlanned = campaign.state === 'PLANNED'
  const isRunning = campaign.state === 'RUNNING'
  const isParticipated = !!campaign.participated

  const showError = (e, defaultMessage) => {
    const {message} = getErrorInfo(e, defaultMessage)
    setDialog({type: 'warning', title: message, onConfirm: () => setDialog(null)})
  }

  // 절전 캠페인 참여하기
  const participate = () => {
    if (isLoading || !campaign.eventId) return
    setIsLoading(true)
    dispatch(mainActions.postParticipation(campaign.eventId))
      .unwrap()
      .then(() => getMain())
      .catch((e) => {
        // 이미 참여한 경우에는 화면만 새로 고친다
        if (getErrorInfo(e).code === ERROR_ALREADY_PARTICIPATED) getMain()
        else showError(e, '참여하지 못했습니다. 잠시 후 다시 시도해주세요.')
      })
      .finally(() => setIsLoading(false))
  }

  // 절전 실천 가이드 체크 / 해제
  const checkGuide = (guideId, checked) => {
    dispatch(mainActions.putGuideCheck({eventId: campaign.eventId, guideId, checked}))
      .unwrap()
      .then(() => getMain())
      .catch((e) => {
        showError(e, '체크하지 못했습니다. 잠시 후 다시 시도해주세요.')
        getMain()
      })
  }

  // 캠페인 시각 표기. 오늘이 아니면 날짜를 앞에 붙인다
  const campaignTime = () => {
    const time = `${formatTime(campaign.startDateTime)}~${formatTime(campaign.endDateTime)}`
    const today = new Date()
    const todayText = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`
    const date = formatDate(campaign.startDateTime)
    return date === todayText ? time : `${date.slice(5)} ${time}`
  }

  // ---------- 절전 캠페인 상태 카드 ----------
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
            <div className="settlement">
              <p className="settlement_label">예정 정산금</p>
              <p className="settlement_amount">{formatWon(campaign.expectedSettlementAmount)}원</p>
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

  // ---------- 누진 구간 카드 ----------
  const renderProgressive = () => {
    if (!progressive) return null
    const hasNext = progressive.nextTier !== null && progressive.nextTier !== undefined

    // 구간별 막대 채움 비율: 지난 구간은 가득, 현재 구간은 쓴 만큼, 다음 구간은 비움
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

  // ---------- 절전 실천 가이드 (진행 시) ----------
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
                disabled={!isParticipated}
                onChange={(e) => checkGuide(guide.guideId, e.target.checked)}
              />
              <div className={classNames('flex_grow', {dimmed: !isParticipated})}>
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
          {isParticipated
            ? '체크는 사용자 실행 확인용이며, 실제 감축실적은 계량값으로 검증합니다.'
            : '참여하기를 누르면 실천 항목을 체크할 수 있습니다. 진행 중에 참여해도 정산금은 똑같이 나눕니다.'}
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
        {/* 후원 영역 */}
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
            {/* 진행 시: 현재 수요전력, 목표 수요전력, 감축현황 */}
            <div className="flex gap_8">
              <Tile label="현재 수요전력" value={formatNumber(power.currentDemandKw)} unit="kW" />
              <Tile label="목표 수요전력" value={formatNumber(campaign.targetDemandKw)} unit="kW" />
              <Tile
                label="감축현황"
                value={formatNumber(campaign.currentReductionKw)}
                unit="kW"
                hint={`감축량 ${formatNumber(campaign.reductionKwh)}kWh`}
              />
            </div>
            <div className="flex gap_8">
              <div className="tile estimate">
                <p className="lbl">예상 정산 금액</p>
                <p className="num">
                  {formatWon(campaign.estimatedSettlementAmount)}
                  <span className="unit">원</span>
                </p>
              </div>
              <div className="tile left">
                <p className="lbl">참여자 수</p>
                <p className="num">
                  {formatNumber(campaign.participantCount, 0)}
                  <span className="unit">명</span>
                </p>
                <p className="hint">세대당 {formatWon(campaign.perHouseholdAmount)}원</p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* 평상시 및 예정 시 */}
            <div className="flex gap_8">
              <Tile label="현재 수요전력" value={formatNumber(power.currentDemandKw)} unit="kW" />
              <Tile label="오늘 최대수요" value={formatNumber(power.todayMaxDemandKw)} unit="kW" />
              <Tile label="설비 허용용량" value={formatNumber(power.facilityCapacityKw)} unit="kW" />
            </div>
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
          </>
        )}

        {/* 현재 수요전력 그래프 (최근 2시간). 진행 시에는 캠페인 구간을 표시한다 */}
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
                    {formatNumber(power.peak?.billingBasisKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
                <div className="flex_grow">
                  <p className="lbl">이번 달</p>
                  <p className="num">
                    {formatNumber(power.peak?.thisMonthKw)}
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
                    {formatNumber(power.basePower?.todayMinKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
                <div className="flex_grow">
                  <p className="lbl">평소 기본 전력</p>
                  <p className="num">
                    {formatNumber(power.basePower?.usualKw)}
                    <span className="unit">kW</span>
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 평상시 비활성, 예정·진행중 참여 전 활성, 참여 후 "참여완료"(비활성) */}
        {isParticipated ? (
          <Button type="primary" size="lg" viewType="mobile" disabled>
            절전 캠페인 참여완료
          </Button>
        ) : (
          <Button
            type="primary"
            size="lg"
            viewType="mobile"
            disabled={!(isPlanned || isRunning) || isLoading}
            onClick={participate}>
            절전 캠페인 참여하기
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
