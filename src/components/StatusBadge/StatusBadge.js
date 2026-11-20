import React from 'react'
import classNames from 'classnames'

import './StatusBadge.scss'

// 상태 배지
//  - kind: done(진한 초록: 지급 완료) / wait(호박색: 정산 중, 예정) / ing(옅은 초록: 지급 대기, 가입, 종료, 진행) / off(회색: 미가입, 취소)
function StatusBadge({kind = 'ing', children}) {
  return <em className={classNames('status_badge', kind)}>{children}</em>
}

export default StatusBadge
