import React from 'react'
import {map} from 'lodash-es'
import {Button} from 'react-xg-ui'
import {BottomSheet} from '../../components'
import {formatNumber, formatWon} from '../../helpers'
import {SEASON_NOTE} from './const'

// 누진 구간 요금 안내 창
//  - 다음 구간이 있으면: 다음 구간에 들어갈 때의 기본요금·전력량 요금 변동
//  - 가장 높은 구간이면: 현재 요금만
function ProgressiveSheet({isShow, progressive, onClose}) {
  if (!progressive) return null

  const hasNext = progressive.nextTier !== null && progressive.nextTier !== undefined
  const notes = SEASON_NOTE[progressive.seasonCode] || SEASON_NOTE.OTHER

  const title = hasNext ? `${progressive.nextTier}구간 진입 시 요금 안내` : `현재 ${progressive.tier}구간 요금 안내`
  const desc = hasNext
    ? `현재 ${progressive.tier}구간 → ${progressive.nextTier}구간 (월 ${formatNumber(progressive.nextTierStartKwh, 0)}kWh 초과)`
    : '가장 높은 구간입니다'

  const rows = [
    {
      label: '기본요금',
      current: `${formatWon(progressive.baseCharge)}원`,
      next: hasNext ? `${formatWon(progressive.nextBaseCharge)}원` : null,
      diff: hasNext ? `+${formatWon(progressive.baseChargeDiff)}원` : null,
    },
    {
      label: '전력량 요금 (kWh당)',
      current: `${formatNumber(progressive.unitPrice)}원`,
      next: hasNext ? `${formatNumber(progressive.nextUnitPrice)}원` : null,
      diff: hasNext ? `+${formatNumber(progressive.unitPriceDiff)}원` : null,
    },
  ]

  return (
    <BottomSheet isShow={isShow} title={title} desc={desc} onClose={onClose}>
      <div className="progressive_sheet flex_column">
        {map(rows, (row) => (
          <div className="rate_card" key={row.label}>
            <p className="lbl">{row.label}</p>
            <div className="flex flex_space_between flex_vertical_center">
              <p className="rate">
                {row.current}
                {row.next && (
                  <>
                    <span className="arrow">→</span>
                    {row.next}
                  </>
                )}
              </p>
              {row.diff && <span className="badge diff">{row.diff}</span>}
            </div>
          </div>
        ))}

        <div className="notes">
          <p>
            ※ 이번 달 단지 합계 사용량을 세대 수로 나눈 세대당 평균(
            {formatNumber(progressive.perHouseholdKwh)}kWh) 기준입니다
          </p>
          {map(notes, (note) => (
            <p key={note}>{note}</p>
          ))}
        </div>

        <Button type="primary" size="lg" viewType="mobile" onClick={onClose}>
          확인
        </Button>
      </div>
    </BottomSheet>
  )
}

export default ProgressiveSheet
