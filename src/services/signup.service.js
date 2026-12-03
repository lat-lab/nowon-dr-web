import axios from 'axios'
import APIConfig from './api.config'

export const getSignupOptions = () => axios.get(`${APIConfig.url}/auth/signup/options`)
export const getSignupHouseholds = (siteUuid) =>
  axios.get(`${APIConfig.url}/auth/signup/households`, {params: {siteUuid}})
export const getTerms = (termsId) => axios.get(`${APIConfig.url}/auth/terms/${termsId}`)
// 응답 {statusCode, joinRouteCode}: 사전 등록 명단과 맞으면 APPROVED, 아니면 PENDING(관리사무소 확인 중)
export const postSignup = (param) => axios.post(`${APIConfig.url}/auth/signup`, param)
