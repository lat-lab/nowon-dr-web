import React from 'react'
import {find} from 'lodash-es'
import {useNavigate, useParams, Navigate} from 'react-router-dom'
import {useTermsLinks} from '../../helpers'
import {PageHead, TermsContent} from '../../components'

import {useDispatch} from 'react-redux'
import {signupActions} from '../../actions/signup.action'

import './Terms.scss'

const LOAD_ERROR_TEXT = '약관 내용을 불러오지 못했습니다.'

// 약관 보기 (REQ-02-03): 설정에서는 /settings/terms/:termsPath, 로그인 화면에서는 /terms/:termsPath (isPublic, 로그인 없이 열린다)
function TermsView({isPublic = false}) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const {termsPath} = useParams()
  const {termsLinks, isLoaded, isFailed} = useTermsLinks()

  const [terms, setTerms] = React.useState(null)

  const backPath = isPublic ? '/login' : '/settings'
  const link = find(termsLinks, {path: termsPath})
  const termsId = link ? link.termsId : null

  React.useEffect(() => {
    if (termsId === null) return
    setTerms(null)
    dispatch(signupActions.getTerms(termsId))
      .unwrap()
      .then((response) => setTerms(response.data))
      .catch(() => setTerms({content: LOAD_ERROR_TEXT}))
  }, [termsId])

  if (isLoaded && termsId === null) return <Navigate to={backPath} replace />

  const view = (
    <>
      <PageHead title={link?.name || ''} onBack={() => navigate(backPath)} />

      <div className="app_body terms_container flex_column gap_12 flex_grow">
        <div className="card terms_card">
          <TermsContent content={isFailed ? LOAD_ERROR_TEXT : terms?.content} />
        </div>
      </div>
    </>
  )

  // 로그인 전에는 AppView 밖이라 화면 틀을 직접 두른다
  return isPublic ? <div className="app_container app_frame flex_column">{view}</div> : view
}

export default TermsView
