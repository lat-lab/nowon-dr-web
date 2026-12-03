import Axios from '../helpers/axios'
import APIConfig from './api.config'

export const getSettings = () => Axios.getInstance().get(`${APIConfig.url}/app/settings`)
export const putNotification = (notiUseFlag) =>
  Axios.getInstance().put(`${APIConfig.url}/app/settings/notification`, {notiUseFlag})
