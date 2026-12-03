import axios from 'axios'
import APIConfig from './api.config'

export const getKakaoConfig = () => axios.get(`${APIConfig.url}/auth/kakao/config`)
// code: 카카오 인가 코드. 가입 전이면 signupToken 과 카카오에서 받은 정보를 돌려준다
export const postKakaoLogin = ({code}) => axios.post(`${APIConfig.url}/auth/kakao/login`, {code})
export const postKakaoSignup = (param) => axios.post(`${APIConfig.url}/auth/kakao/signup`, param)
