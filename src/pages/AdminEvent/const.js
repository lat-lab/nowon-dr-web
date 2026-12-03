import {map, range} from 'lodash-es'

export const HISTORY_LIMIT = 5
export const PARTICIPANT_LIMIT = 5

export const STATUS_KIND = {PLANNED: 'wait', RUNNING: 'ing', ENDED: 'ing', CANCELED: 'off'}

export const SETTLE_STATUS_NAME = {WAITING: '정산 전', DONE: '정산 완료', SKIPPED: '계측값 부족'}

// 회차별 목표 감축률 (%, 기준수요 대비). 10 · 11월은 운영 계획에 없어 "그 외"와 같은 값으로 본다
//  - isNamed: 도움말 첫 줄에 "12월(동계)"처럼 계절 이름을 붙일지
export const TARGET_RATE_SEASONS = [
  {key: 'WINTER', name: '동계', period: '12~2월', months: [12, 1, 2], min: 3, max: 5, isNamed: true},
  {key: 'SUMMER', name: '하계', period: '6~8월', months: [6, 7, 8], min: 5, max: 7, isNamed: true},
  {key: 'OTHER', name: '그 외', period: '3~5월, 9~11월', months: [3, 4, 5, 9, 10, 11], min: 3, max: 5, isNamed: false},
]

export const TIME_OPTIONS = map(range(0, 24 * 60, 15), (minutes) => {
  const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  return {name: time, value: time}
})
