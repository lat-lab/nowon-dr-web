import React from 'react'
import classNames from 'classnames'

import './StatCard.scss'

// 운영자 화면의 숫자 카드 (제목 + 큰 숫자 + 단위 + 보조 문구)
//  - dark: 초록 바탕 (정산 예정 크레딧)
function StatCard({title, value, unit, hint, dark}) {
  return (
    <div className={classNames('box shadow stat_card', {dark})}>
      <p className="stat_title">{title}</p>
      <p className="stat_value">
        {value}
        {unit && <span className="unit">{unit}</span>}
      </p>
      {hint && <p className="stat_hint">{hint}</p>}
    </div>
  )
}

export default StatCard
