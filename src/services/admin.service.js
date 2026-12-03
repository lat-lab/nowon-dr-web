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

export const getDashboard = () => Axios.getInstance().get(`${URL}/dashboard`)

export const getCredits = ({page, limit}) => Axios.getInstance().get(`${URL}/credits`, {params: {page, limit}})
export const putCreditPay = (creditId) => Axios.getInstance().put(`${URL}/credits/${creditId}/pay`)
// 정산 확정: 정산 중 전부 → 지급 대기
export const putCreditConfirm = () => Axios.getInstance().put(`${URL}/credits/confirm`)

// ---------- 참여자(가입자) 관리 ----------
// status: ALL / PENDING / APPROVED / REJECTED
export const getHouseholds = ({page, limit, keyword, status}) =>
  Axios.getInstance().get(`${URL}/households`, {params: clean({page, limit, keyword, status})})
export const getHouseholdsExport = ({keyword, status}) =>
  Axios.getInstance().get(`${URL}/households/export`, {params: clean({keyword, status}), responseType: 'blob'})
// 승인·반려는 확인 중인 계정만
export const putHouseholdApprove = (userUuid) => Axios.getInstance().put(`${URL}/households/${userUuid}/approve`)
export const putHouseholdReject = ({userUuid, rejectReason}) =>
  Axios.getInstance().put(`${URL}/households/${userUuid}/reject`, {rejectReason})
export const putResetPassword = (userUuid) =>
  Axios.getInstance().put(`${URL}/households/${userUuid}/reset-password`)
// 반려된 가입 신청만 삭제할 수 있다
export const deleteHousehold = (userUuid) => Axios.getInstance().delete(`${URL}/households/${userUuid}`)

// ---------- 사전 등록 명단 ----------
// joined: ALL 전체 / JOINED 가입 / NOT_JOINED 미가입
export const getResidents = ({page, limit, keyword, joined}) =>
  Axios.getInstance().get(`${URL}/residents`, {params: clean({page, limit, keyword, joined})})
// consentDate: 'yyyy-MM-dd' 또는 null
export const postResident = ({dong, ho, residentName, birthDate, mobileNumber, consentDate}) =>
  Axios.getInstance().post(`${URL}/residents`, {dong, ho, residentName, birthDate, mobileNumber, consentDate})
// 동·호수는 가입하지 않은 줄만 바꿀 수 있다
export const putResident = ({residentId, dong, ho, residentName, birthDate, mobileNumber, consentDate}) =>
  Axios.getInstance().put(`${URL}/residents/${residentId}`, {dong, ho, residentName, birthDate, mobileNumber, consentDate})
export const deleteResident = (residentId) => Axios.getInstance().delete(`${URL}/residents/${residentId}`)
export const getResidentTemplate = () => Axios.getInstance().get(`${URL}/residents/template`, {responseType: 'blob'})
// save=false 면 저장하지 않고 줄마다 결과만 받는다 (미리보기)
export const postResidentImport = ({file, save}) => {
  const form = new FormData()
  form.append('file', file)
  return Axios.getInstance().post(`${URL}/residents/import`, form, {
    params: {save},
    headers: {'Content-Type': 'multipart/form-data'},
  })
}

export const getEvents = ({page, limit}) => Axios.getInstance().get(`${URL}/events`, {params: {page, limit}})
export const getEventOptions = () => Axios.getInstance().get(`${URL}/events/options`)
// 예상 기준수요: 최근 평일 같은 시간대 평균
export const getEventExpectedBaseline = ({siteUuid, startTime}) =>
  Axios.getInstance().get(`${URL}/events/expected-baseline`, {params: {siteUuid, startTime}})
export const getEventParticipants = ({eventId, page, limit}) =>
  Axios.getInstance().get(`${URL}/events/${eventId}/participants`, {params: {page, limit}})
export const postEvent = ({siteUuid, startDateTime, endDateTime, targetReductionKw}) =>
  Axios.getInstance().post(`${URL}/events`, {siteUuid, startDateTime, endDateTime, targetReductionKw})
export const postEventCancel = ({eventId, cancelReason}) =>
  Axios.getInstance().post(`${URL}/events/${eventId}/cancel`, {cancelReason})

export const getAlarms = ({page, limit, from, to, alarmTypeCode, channelCode}) =>
  Axios.getInstance().get(`${URL}/alarms`, {params: clean({page, limit, from, to, alarmTypeCode, channelCode})})
export const getAlarmOptions = () => Axios.getInstance().get(`${URL}/alarms/options`)

export const getSiteInfo = () => Axios.getInstance().get(`${URL}/site-info`)
export const getNotices = () => Axios.getInstance().get(`${URL}/notices`)
export const getNotice = (noticeId) => Axios.getInstance().get(`${URL}/notices/${noticeId}`)
export const postNotice = ({title, content}) => Axios.getInstance().post(`${URL}/notices`, {title, content})
export const putNotice = ({noticeId, title, content}) =>
  Axios.getInstance().put(`${URL}/notices/${noticeId}`, {title, content})
export const deleteNotice = (noticeId) => Axios.getInstance().delete(`${URL}/notices/${noticeId}`)
