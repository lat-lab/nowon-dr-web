import {map, range} from 'lodash-es'

// 페이지 크기
export const HISTORY_LIMIT = 5 // 이벤트 이력
export const PARTICIPANT_LIMIT = 5 // 이벤트별 참여자

// 이벤트 상태 배지 모양
export const STATUS_KIND = {PLANNED: 'wait', RUNNING: 'ing', ENDED: 'ing', CANCELED: 'off'}

// 15분 단위 시각 선택지 (00:00 ~ 23:45)
export const TIME_OPTIONS = map(range(0, 24 * 60, 15), (minutes) => {
  const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  return {name: time, value: time}
})
