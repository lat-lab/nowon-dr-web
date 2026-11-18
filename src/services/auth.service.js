import axios from 'axios'
import Axios from '../helpers/axios'
import APIConfig from './api.config'

export const login = ({userId, pwd}) => axios.post(`${APIConfig.url}/auth/login`, {userId, pwd})
export const logout = () => Axios.getInstance().get(`${APIConfig.url}/auth/logout`)
export const getUserInfo = () => Axios.getInstance().get(`${APIConfig.url}/auth/user-info`)
