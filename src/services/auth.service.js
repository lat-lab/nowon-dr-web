import axios from 'axios'
import Axios from '../helpers/axios'
import APIConfig from './api.config'

// loginType: 참여자 화면 'APP', 운영자 화면 'ADMIN'
export const login = ({userId, pwd, loginType}) =>
  axios.post(`${APIConfig.url}/auth/login`, {userId, pwd, loginType})
export const logout = () => Axios.getInstance().get(`${APIConfig.url}/auth/logout`)
export const getUserInfo = () => Axios.getInstance().get(`${APIConfig.url}/auth/user-info`)
