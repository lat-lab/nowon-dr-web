import Axios from '../helpers/axios'
import APIConfig from './api.config'

// 설정: 내 정보, 알림 설정, 문의처
export const getSettings = () => Axios.getInstance().get(`${APIConfig.url}/app/settings`)
export const putNotification = (notiUseFlag) =>
  Axios.getInstance().put(`${APIConfig.url}/app/settings/notification`, {notiUseFlag})
