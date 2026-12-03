import React from 'react'
import {map} from 'lodash-es'
import {Checkbox, Icon, Modal} from 'react-xg-ui'

import {useDispatch} from 'react-redux'
import {signupActions} from '../../actions/signup.action'
import {SIGNUP_MIN_AGE} from '../../helpers/utility'
import TermsContent from '../TermsContent/TermsContent'

import './TermsAgree.scss'

// 예: [필수] 서비스 이용약관 동의
const termsLabel = (terms) =>
  `${terms.requiredFlag ? '[필수]' : '[선택]'} ${terms.title}${/동의$/.test(terms.title) ? '' : ' 동의'}`

// form: helpers/useSignupForm 이 돌려준 값
function TermsAgree({form}) {
  const dispatch = useDispatch()
  const {termsList, agreed, isAgeChecked, isAllAgreed, isError, handleOnAgree, handleOnAgeCheck, handleOnAgreeAll} =
    form

  const [viewTerms, setViewTerms] = React.useState(null)

  const openTerms = (termsId) => {
    dispatch(signupActions.getTerms(termsId))
      .unwrap()
      .then((response) => setViewTerms(response.data))
      .catch(() => setViewTerms({title: '약관', content: '약관 내용을 불러오지 못했습니다.'}))
  }

  return (
    <div className="terms_agree_container">
      <div className={`terms_card ${isError.terms ? 'error' : ''}`}>
        <div className="terms_row">
          <Checkbox
            id="termsAll"
            size="lg"
            checked={isAllAgreed}
            onChange={(e) => handleOnAgreeAll(e.target.checked)}>
            전체 동의
          </Checkbox>
        </div>
        {map(termsList, (terms) => (
          <div className="terms_row flex flex_vertical_center" key={terms.termsId}>
            <div className="flex_grow">
              <Checkbox
                id={`terms_${terms.termsId}`}
                size="lg"
                checked={!!agreed[terms.termsId]}
                onChange={(e) => handleOnAgree(terms.termsId, e.target.checked)}>
                {termsLabel(terms)}
              </Checkbox>
            </div>
            <a className="btn_view flex flex_vertical_center" onClick={() => openTerms(terms.termsId)}>
              보기
              <Icon id="arrowRight" width={16} height={16} fill="#7b8a82" />
            </a>
          </div>
        ))}
        <div className="terms_row">
          <Checkbox
            id="termsAge"
            size="lg"
            checked={isAgeChecked}
            onChange={(e) => handleOnAgeCheck(e.target.checked)}>
            {`[필수] 만 ${SIGNUP_MIN_AGE}세 이상입니다.`}
          </Checkbox>
        </div>
      </div>
      {isError.terms && <p className="terms_error">필수 항목에 모두 동의해주세요.</p>}

      <Modal
        isShow={!!viewTerms}
        isShowDimm
        viewType="mobile"
        locale="ko"
        title={viewTerms?.title || ''}
        buttonList={['confirm']}
        confirm={() => setViewTerms(null)}
        close={() => setViewTerms(null)}
        style={{width: 'min(calc(100vw - 48px), 420px)'}}
        className="terms_modal">
        <div className="terms_content">
          <TermsContent content={viewTerms?.content} />
        </div>
      </Modal>
    </div>
  )
}

export default TermsAgree
