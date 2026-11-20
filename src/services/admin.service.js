import Axios from '../helpers/axios'
import APIConfig from './api.config'

const URL = `${APIConfig.url}/admin`

// 값이 없는 인자는 보내지 않는다
const clean = (params) => {
  const result = {}
  Object.keys(params || {}).forEach((key) => {
    const value = params[key]
    if (value !== undefined && value !== null && value !== '') result[key] = value
  })
  return result
}

// ---------- 메인 ----------
// 전력 현황 + 절전 캠페인 상태(참여중인 세대 리스트 포함) + 크레딧 합계
export const getDashboard = () => Axios.getInstance().get(`${URL}/dashboard`)

// ---------- 크레딧 관리 ----------
export const getCredits = ({page, limit}) => Axios.getInstance().get(`${URL}/credits`, {params: {page, limit}})
// 지급 처리: 지급 대기 → 지급 완료
export const putCreditPay = (creditId) => Axios.getInstance().put(`${URL}/credits/${creditId}/pay`)
// 정산 확정: 정산 중 전부 → 지급 대기
export const putCreditConfirm = () => Axios.getInstance().put(`${URL}/credits/confirm`)

// ---------- 참여자(거주자) 관리 ----------
export const getHouseholds = ({page, limit, keyword, joined}) =>
  Axios.getInstance().get(`${URL}/households`, {params: clean({page, limit, keyword, joined})})
// 엑셀 파일 (blob)
export const getHouseholdsExport = ({keyword, joined}) =>
  Axios.getInstance().get(`${URL}/households/export`, {params: clean({keyword, joined}), responseType: 'blob'})
export const putResetPassword = (householdId) =>
  Axios.getInstance().put(`${URL}/households/${householdId}/reset-password`)

// ---------- 이벤트 관리 ----------
export const getEvents = ({page, limit}) => Axios.getInstance().get(`${URL}/events`, {params: {page, limit}})
export const getEventOptions = () => Axios.getInstance().get(`${URL}/events/options`)
export const getEventParticipants = ({eventId, page, limit}) =>
  Axios.getInstance().get(`${URL}/events/${eventId}/participants`, {params: {page, limit}})
// 수동 발령
export const postEvent = ({siteUuid, startDateTime, endDateTime, targetReductionKw, unitPrice}) =>
  Axios.getInstance().post(`${URL}/events`, {siteUuid, startDateTime, endDateTime, targetReductionKw, unitPrice})
// 발령 취소
export const postEventCancel = ({eventId, cancelReason}) =>
  Axios.getInstance().post(`${URL}/events/${eventId}/cancel`, {cancelReason})

// ---------- 알람 관리 ----------
export const getAlarms = ({page, limit, from, to, alarmTypeCode, channelCode}) =>
  Axios.getInstance().get(`${URL}/alarms`, {params: clean({page, limit, from, to, alarmTypeCode, channelCode})})
export const getAlarmOptions = () => Axios.getInstance().get(`${URL}/alarms/options`)

// ---------- 기타 ----------
export const getSiteInfo = () => Axios.getInstance().get(`${URL}/site-info`)
export const getNotices = () => Axios.getInstance().get(`${URL}/notices`)
export const getNotice = (noticeId) => Axios.getInstance().get(`${URL}/notices/${noticeId}`)
export const postNotice = ({title, content}) => Axios.getInstance().post(`${URL}/notices`, {title, content})
export const putNotice = ({noticeId, title, content}) =>
  Axios.getInstance().put(`${URL}/notices/${noticeId}`, {title, content})
export const deleteNotice = (noticeId) => Axios.getInstance().delete(`${URL}/notices/${noticeId}`)
