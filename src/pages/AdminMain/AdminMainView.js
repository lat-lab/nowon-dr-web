import React from 'react'
import classNames from 'classnames'
import {map} from 'lodash-es'
import {Icon} from 'react-xg-ui'
import {useInterval, formatNumber, formatWon, formatTime, formatDate, formatMinutes} from '../../helpers'
import {DemandChart, StatCard, AdminTable} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminMain.scss'

const hasValue = (value) => value !== null && value !== undefined

// 메인 화면을 다시 조회하는 간격 (60초)
const REFRESH_INTERVAL = 60 * 1000

// 운영자 메인 (REQ-12-01): 절전 캠페인 상태(없음 / 예정 / 진행중)에 따라 카드와 참여 세대 리스트가 달라진다
function AdminMainView(props) {
  const dispatch = useDispatch()

  const {dashboard} = useSelector((state) => {
    return state['admin.action']
  }, shallowEqual)

  const getDashboard = () => dispatch(adminActions.getDashboard())

  React.useEffect(() => {
    getDashboard()
  }, [])

  // 60초마다 다시 조회한다
  useInterval(getDashboard, REFRESH_INTERVAL)

  const power = dashboard?.power || {}
  const campaign = dashboard?.campaign || {state: 'NONE'}
  const credit = dashboard?.credit || {}
  const progressive = power.progressive
  const householdCount = dashboard?.householdCount
  const isPlanned = campaign.state === 'PLANNED'
  const isRunning = campaign.state === 'RUNNING'
  const isIdle = !isPlanned && !isRunning
  const participantCount = campaign.participantCount || 0

  // 캠페인 시각 표기. 오늘이 아니면 날짜를 앞에 붙인다
  const campaignTime = () => {
    const time = `${formatTime(campaign.startDateTime)}~${formatTime(campaign.endDateTime)}`
    const today = new Date()
    const todayText = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`
    const date = formatDate(campaign.startDateTime)
    return date === todayText ? time : `${date.slice(5)} ${time}`
  }

  // ---------- 절전 캠페인 상태 띠 ----------
  const renderBanner = () => {
    if (isIdle) {
      return (
        <div className="box campaign_banner idle flex flex_vertical_center gap_16">
          <div className="icbox flex center">
            <Icon id="notification" width={22} height={22} fill="#8a9a91" />
          </div>
          <p className="banner_title">진행 중이거나 예정된 절전 캠페인이 없습니다.</p>
        </div>
      )
    }
    return (
      <div className={classNames('box campaign_banner flex flex_vertical_center gap_16', isRunning ? 'running' : 'planned')}>
        <div className="icbox flex center">
          <Icon id="notification" width={22} height={22} fill={isRunning ? '#ffffff' : '#d99e00'} />
        </div>
        <div>
          <p className="banner_title">
            {isRunning ? '절전 캠페인이 진행 중입니다.' : '절전 캠페인이 예정되어 있습니다.'}
          </p>
          <p className="banner_time">
            {campaignTime()} |{' '}
            {isRunning
              ? `${formatMinutes(campaign.minutesToEnd)} 후 종료 예정`
              : `${formatMinutes(campaign.minutesToStart)} 후 시작`}
          </p>
        </div>
        <div className="flex_grow banner_progress">
          {isRunning && (
            <>
              <div className="bar">
                <i style={{width: `${campaign.progressPercent || 0}%`}} />
              </div>
              <div className="flex flex_space_between bar_time">
                <span>{formatTime(campaign.startDateTime)}</span>
                <span>{formatTime(campaign.endDateTime)}</span>
              </div>
            </>
          )}
        </div>
        <div className="banner_amount">
          <p className="amount_label">예정 정산금 · 목표 {formatNumber(campaign.targetReductionKw)} kW 달성 시</p>
          <p className="amount">{formatWon(campaign.expectedSettlementAmount)}원</p>
        </div>
      </div>
    )
  }

  // ---------- 위쪽 카드 4개 ----------
  const renderTopCards = () => {
    if (isIdle) {
      return (
        <div className="grid top_cards">
          <StatCard title="현재 수요전력" value={formatNumber(power.currentDemandKw)} unit="kW" />
          <StatCard title="오늘 최대수요" value={formatNumber(power.todayMaxDemandKw)} unit="kW" />
          <StatCard title="설비 허용용량" value={formatNumber(power.facilityCapacityKw)} unit="kW" />
          <StatCard title="참여 가능 세대 수" value={formatNumber(householdCount, 0)} unit="세대" />
        </div>
      )
    }
    const hasReduction = isRunning && hasValue(campaign.currentReductionKw)
    return (
      <div className="grid top_cards">
        <StatCard title="현재 수요전력" value={formatNumber(power.currentDemandKw)} unit="kW" />
        <StatCard
          title="목표 수요전력"
          value={formatNumber(campaign.targetDemandKw)}
          unit="kW"
          hint={`기준부하 ${formatNumber(campaign.cblKw)} kW − 목표 ${formatNumber(campaign.targetReductionKw)} kW`}
        />
        {isRunning ? (
          <StatCard
            title="감축현황"
            value={hasReduction ? formatNumber(campaign.currentReductionKw) : '-'}
            unit={hasReduction ? 'kW 감축중' : ''}
            hint={`감축량 ${hasValue(campaign.reductionKwh) ? Number(campaign.reductionKwh).toFixed(1) : '-'} kWh`}
          />
        ) : (
          <StatCard title="감축현황" value="-" hint="캠페인 시작 전" />
        )}
        <StatCard
          title="참여중 세대 / 참여 가능 세대"
          value={`${formatNumber(participantCount, 0)} / ${formatNumber(householdCount, 0)}`}
          unit="세대"
        />
      </div>
    )
  }

  // ---------- 누진 구간 띠 ----------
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
      <div className="box shadow pad progressive_box flex flex_vertical_center flex_space_between">
        <div>
          <p className="progressive_title">
            현재 누진 <span className="tier">{progressive.tier}구간</span> 적용 중
          </p>
          <p className="progressive_desc">
            {hasNext
              ? `${progressive.nextTier}구간까지 ${formatNumber(progressive.remainKwh)} kWh 남았어요`
              : '가장 높은 구간입니다'}
          </p>
        </div>
        <div className="tier_bars flex gap_8">
          {map([1, 2, 3], (tierNo) => (
            <div className="flex_grow" key={tierNo}>
              <div className="bar">
                <i className={classNames({current: tierNo === progressive.tier})} style={{width: `${fill(tierNo)}%`}} />
              </div>
              <p className="tier_name">{tierNo}구간</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ---------- 참여중인 세대 리스트 ----------
  const renderParticipants = () => {
    return (
      <div className="box shadow table_box participants_box flex_grow">
        <div className="sec_row flex flex_space_between flex_vertical_center">
          <p className="sec">참여중인 세대 리스트</p>
          {!isIdle && (
            <b className="count">
              {formatNumber(participantCount, 0)} / {formatNumber(householdCount, 0)} 세대
            </b>
          )}
        </div>
        {isIdle ? (
          <div className="participants_empty">
            <p className="empty_title">진행 중인 절전 캠페인이 없습니다.</p>
            <p className="empty_desc">캠페인이 시작되면 참여 세대가 표시됩니다.</p>
          </div>
        ) : (
          <AdminTable
            headers={[
              {key: 'householdName', title: '세대주'},
              {key: 'dongHo', title: '동·호수', render: (row) => (row.dong ? `${row.dong}동 ${row.ho}호` : '-')},
              {key: 'participatedAt', title: '참여 시각', render: (row) => formatTime(row.participatedAt)},
              {
                key: 'checkedCount',
                title: '실천 확인',
                // 실천 확인은 캠페인이 시작된 뒤에 할 수 있다
                render: (row) => (isRunning ? `${row.checkedCount || 0}/${campaign.guideCount || 0}` : '-'),
              },
            ]}
            rows={campaign.participants || []}
            emptyText="아직 참여한 세대가 없습니다."
          />
        )}
      </div>
    )
  }

  // 그래프에 표시할 캠페인 구간 (진행중일 때)
  const band = isRunning ? {from: formatTime(campaign.startDateTime), to: formatTime(campaign.endDateTime)} : null

  return (
    <div className="admin_main_container flex_column gap_16">
      {renderBanner()}
      {renderTopCards()}

      <div className="grid main_body">
        <div className="flex_column gap_16 main_left">
          <div className="box shadow pad">
            <p className="chart_title">현재 수요전력 (최근 2시간)</p>
            <DemandChart data={power.demandChart || []} band={band} height={210} tickInterval={15} />
          </div>
          {renderProgressive()}
          <div className="grid bottom_cards">
            <StatCard title="피크 · 산정기준" value={formatNumber(power.peak?.billingBasisKw)} unit="kW" />
            <StatCard title="피크 · 이번 달" value={formatNumber(power.peak?.thisMonthKw)} unit="kW" />
            <StatCard title="오늘 최저 전력" value={formatNumber(power.basePower?.todayMinKw)} unit="kW" />
            <StatCard title="평소 기본 전력" value={formatNumber(power.basePower?.usualKw)} unit="kW" />
          </div>
        </div>

        <div className="flex_column gap_16 main_right">
          <div className="grid half_cards">
            <StatCard title="누적 지급 크레딧" value={formatWon(credit.paidAmount)} unit="원" />
            <StatCard title="정산 예정 크레딧" value={formatWon(credit.settlingAmount)} unit="원" dark />
          </div>
          {!isRunning && (
            <div className="grid half_cards">
              <StatCard
                title="히트펌프 감축전력"
                value={formatNumber(power.heatpumpAvailKw)}
                unit="kW"
                hint="현재 조절 가능한 전력"
              />
              <StatCard
                title="전기차 공급전력"
                value={formatNumber(power.evAvailKw)}
                unit={`kW / ${formatNumber(power.evAvailKwh)} kWh`}
                hint="현재 방전 가능한 전력"
              />
            </div>
          )}
          {renderParticipants()}
        </div>
      </div>
    </div>
  )
}

export default AdminMainView
