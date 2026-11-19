import axios from 'axios'
import Axios from '../helpers/axios'
import APIConfig from './api.config'

// loginType: 참여자 화면 'APP', 운영자 화면 'ADMIN'
export const login = ({userId, pwd, loginType}) =>
  axios.post(`${APIConfig.url}/auth/login`, {userId, pwd, loginType})
export const logout = () => Axios.getInstance().get(`${APIConfig.url}/auth/logout`)
export const getUserInfo = () => Axios.getInstance().get(`${APIConfig.url}/auth/user-info`)
// 비밀번호 변경 (둘 다 MD5), 회원 탈퇴 (카카오 가입자는 pwd 없이)
export const putPassword = ({currentPwd, newPwd}) =>
  Axios.getInstance().put(`${APIConfig.url}/auth/password`, {currentPwd, newPwd})
export const postWithdraw = ({pwd} = {}) =>
  Axios.getInstance().post(`${APIConfig.url}/auth/withdraw`, {pwd})
