import Axios from '../helpers/axios'
import APIConfig from './api.config'

export const getMain = () => Axios.getInstance().get(`${APIConfig.url}/app/main`)
export const postParticipation = (eventId) =>
  Axios.getInstance().post(`${APIConfig.url}/app/campaigns/${eventId}/participation`)
export const putGuideCheck = ({eventId, guideId, checked}) =>
  Axios.getInstance().put(`${APIConfig.url}/app/campaigns/${eventId}/guides/${guideId}`, {checked})
