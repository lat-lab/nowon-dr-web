import Axios from '../helpers/axios'
import APIConfig from './api.config'

export const getNotices = () => Axios.getInstance().get(`${APIConfig.url}/app/notices`)
export const getNotice = (noticeId) => Axios.getInstance().get(`${APIConfig.url}/app/notices/${noticeId}`)
