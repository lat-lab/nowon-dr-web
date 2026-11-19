import Axios from '../helpers/axios'
import APIConfig from './api.config'

// 참여자 메인: 전력 현황 + 절전 캠페인 상태
export const getMain = () => Axios.getInstance().get(`${APIConfig.url}/app/main`)
// 절전 캠페인 참여하기
export const postParticipation = (eventId) =>
  Axios.getInstance().post(`${APIConfig.url}/app/campaigns/${eventId}/participation`)
// 절전 실천 가이드 체크 / 해제
export const putGuideCheck = ({eventId, guideId, checked}) =>
  Axios.getInstance().put(`${APIConfig.url}/app/campaigns/${eventId}/guides/${guideId}`, {checked})
