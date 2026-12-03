import React from 'react'
import {filter, find, map} from 'lodash-es'
import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {signupActions} from '../actions/signup.action'

// path 는 주소(/terms/service, /settings/terms/service)에 쓰는 이름. isAlways: 약관 목록을 받기 전에도 보여준다
const TERMS_LINK_LIST = [
  {type: 'SERVICE', path: 'service', name: '서비스 이용약관', shortName: '이용약관', isRequired: true, isAlways: true},
  {type: 'PRIVACY', path: 'privacy', name: '개인정보 처리방침', isRequired: true, isAlways: true},
  {
    type: 'MARKETING',
    path: 'marketing',
    name: '광고성 정보(마케팅) 수신 동의',
    shortName: '마케팅 수신 동의',
    isRequired: false,
    isAlways: false,
  },
]

// termsId 는 약관 목록을 받은 뒤에 채워진다
export default function useTermsLinks() {
  const dispatch = useDispatch()

  const {signupOptions} = useSelector((state) => {
    return state['signup.action']
  }, shallowEqual)

  const [isFailed, setIsFailed] = React.useState(false)

  React.useEffect(() => {
    if (signupOptions) return
    dispatch(signupActions.getSignupOptions())
      .unwrap()
      .catch(() => setIsFailed(true))
  }, [])

  const termsLinks = React.useMemo(() => {
    const list = map(TERMS_LINK_LIST, (item) => {
      const terms = find(signupOptions?.terms, {termsTypeCode: item.type})
      return {
        ...item,
        shortName: item.shortName || item.name,
        isRequired: terms ? !!terms.requiredFlag : item.isRequired,
        termsId: terms ? terms.termsId : null,
      }
    })
    return filter(list, (item) => item.isAlways || item.termsId !== null)
  }, [signupOptions])

  return {termsLinks, isLoaded: !!signupOptions, isFailed}
}
