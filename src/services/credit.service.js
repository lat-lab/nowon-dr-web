import Axios from '../helpers/axios'
import APIConfig from './api.config'

// 크레딧: 보유 크레딧, 정산 예정, 적립 내역
export const getCredits = () => Axios.getInstance().get(`${APIConfig.url}/app/credits`)
