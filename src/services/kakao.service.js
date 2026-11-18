import axios from 'axios'
import APIConfig from './api.config'

// 카카오 연결 준비 여부와 인가 주소
export const getKakaoConfig = () => axios.get(`${APIConfig.url}/auth/kakao/config`)
// 카카오 인가 코드로 로그인 (가입 전이면 signupToken 과 카카오에서 받은 정보를 돌려준다)
export const postKakaoLogin = ({code}) => axios.post(`${APIConfig.url}/auth/kakao/login`, {code})
// 카카오 가입 (동·호수 추가 입력)
export const postKakaoSignup = (param) => axios.post(`${APIConfig.url}/auth/kakao/signup`, param)
