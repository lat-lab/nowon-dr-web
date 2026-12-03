import Axios from '../helpers/axios'
import APIConfig from './api.config'

export const getCredits = () => Axios.getInstance().get(`${APIConfig.url}/app/credits`)
