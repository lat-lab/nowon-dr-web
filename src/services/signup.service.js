import axios from 'axios'
import APIConfig from './api.config'

// 가입 화면 선택 항목 (아파트, 연령대, 약관 목록)
export const getSignupOptions = () => axios.get(`${APIConfig.url}/auth/signup/options`)
// 아파트의 동·호수 목록
export const getSignupHouseholds = (siteUuid) =>
  axios.get(`${APIConfig.url}/auth/signup/households`, {params: {siteUuid}})
// 약관 내용
export const getTerms = (termsId) => axios.get(`${APIConfig.url}/auth/terms/${termsId}`)
// 회원가입 (거주자 명단과 이름·동·호수·전화번호 대조)
export const postSignup = (param) => axios.post(`${APIConfig.url}/auth/signup`, param)
