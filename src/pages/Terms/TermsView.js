import React from 'react'
import {map, filter} from 'lodash-es'
import {useNavigate} from 'react-router-dom'
import {Tab} from 'react-xg-ui'
import {PageHead} from '../../components'

import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {signupActions} from '../../actions/signup.action'

import './Terms.scss'

// 이 화면에서 보여주는 약관 종류
const TERMS_TYPE_LIST = ['SERVICE', 'PRIVACY']

// 서비스 이용약관 (REQ-02-03): 가입할 때 동의한 약관(서비스 이용약관, 개인정보 처리방침)을 탭으로 보여준다
function TermsView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const {signupOptions} = useSelector((state) => {
    return state['signup.action']
  }, shallowEqual)

  const [selectedTermsId, setSelectedTermsId] = React.useState(null)
  const [terms, setTerms] = React.useState(null)

  // 카카오 정보 수집 동의는 카카오 가입 화면에서만 쓰므로 여기서는 뺀다
  const termsList = filter(signupOptions?.terms, (item) => TERMS_TYPE_LIST.includes(item.termsTypeCode))

  React.useEffect(() => {
    if (!signupOptions) dispatch(signupActions.getSignupOptions())
  }, [])

  // 약관 목록을 받으면 첫 약관을 고른다
  React.useEffect(() => {
    if (termsList.length > 0 && selectedTermsId === null) setSelectedTermsId(termsList[0].termsId)
  }, [signupOptions])

  React.useEffect(() => {
    if (selectedTermsId === null) return
    setTerms(null)
    dispatch(signupActions.getTerms(selectedTermsId))
      .unwrap()
      .then((response) => setTerms(response.data))
      .catch(() => setTerms({content: '약관 내용을 불러오지 못했습니다.'}))
  }, [selectedTermsId])

  return (
    <>
      <PageHead title="서비스 이용약관" onBack={() => navigate('/settings')} />

      <div className="app_body terms_container flex_column gap_12 flex_grow">
        {termsList.length > 0 && selectedTermsId !== null && (
          <Tab
            type="default"
            viewType="mobile"
            size="lg"
            isFitTab
            data={map(termsList, (item) => ({id: String(item.termsId), name: item.title}))}
            selectedTabId={String(selectedTermsId)}
            onChange={(id) => setSelectedTermsId(Number(id))}
            disabled={false}
          />
        )}
        <div className="card terms_card">{terms?.content}</div>
      </div>
    </>
  )
}

export default TermsView
