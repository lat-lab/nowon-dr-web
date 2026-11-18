import React from 'react'
import {filter, find, map} from 'lodash-es'
import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {signupActions} from '../actions/signup.action'

// 일반 가입과 카카오 가입이 함께 쓰는 입력 묶음
//  - 내 아파트, 동, 호수, 연령대 선택과 약관 동의 상태를 관리한다
//  - termsTypes: 화면에 보여줄 약관 종류
export default function useSignupForm({termsTypes = ['SERVICE', 'PRIVACY']} = {}) {
  const dispatch = useDispatch()

  const {signupOptions, householdOptions} = useSelector((state) => {
    return state['signup.action']
  }, shallowEqual)

  const [selected, setSelected] = React.useState({site: null, dong: null, ho: null, ageGroup: null})
  const [agreed, setAgreed] = React.useState({})
  const [isError, setIsError] = React.useState({})

  // 선택 항목 불러오기
  React.useEffect(() => {
    dispatch(signupActions.getSignupOptions())
  }, [])

  const siteOptions = React.useMemo(
    () => map(signupOptions?.sites || [], (site) => ({name: site.siteName, value: site.siteUuid})),
    [signupOptions],
  )
  const ageGroupOptions = React.useMemo(
    () => map(signupOptions?.ageGroups || [], (age) => ({name: age.name, value: age.code})),
    [signupOptions],
  )
  const termsList = React.useMemo(
    () => filter(signupOptions?.terms || [], (terms) => termsTypes.indexOf(terms.termsTypeCode) > -1),
    [signupOptions],
  )

  // 아파트는 첫 번째를 기본으로 고른다 (지금은 노원에너지제로주택 한 곳)
  React.useEffect(() => {
    if (!selected.site && siteOptions.length > 0) {
      setSelected((state) => ({...state, site: siteOptions[0]}))
    }
  }, [siteOptions])

  // 아파트가 정해지면 그 아파트의 동·호수 목록을 불러온다
  React.useEffect(() => {
    if (selected.site) {
      dispatch(signupActions.getSignupHouseholds(selected.site.value))
    }
  }, [selected.site?.value])

  const dongOptions = React.useMemo(
    () => map(householdOptions?.dongs || [], (item) => ({name: item.dong, value: item.dong})),
    [householdOptions],
  )
  const hoOptions = React.useMemo(() => {
    const dong = find(householdOptions?.dongs || [], {dong: selected.dong?.value})
    return map(dong?.hos || [], (ho) => ({name: ho, value: ho}))
  }, [householdOptions, selected.dong?.value])

  const handleOnSelect = (id, item) => {
    setSelected((state) => ({
      ...state,
      [id]: item,
      // 아파트를 바꾸면 동·호수를, 동을 바꾸면 호수를 다시 고른다
      ...(id === 'site' && {dong: null, ho: null}),
      ...(id === 'dong' && {ho: null}),
    }))
    setIsError((state) => ({...state, [id]: false}))
  }

  const handleOnAgree = (termsId, checked) => {
    setAgreed((state) => ({...state, [termsId]: checked}))
    setIsError((state) => ({...state, terms: false}))
  }

  const isAllAgreed = termsList.length > 0 && termsList.every((terms) => agreed[terms.termsId])
  const handleOnAgreeAll = (checked) => {
    const next = {}
    termsList.forEach((terms) => {
      next[terms.termsId] = checked
    })
    setAgreed(next)
    setIsError((state) => ({...state, terms: false}))
  }

  // 검증. 통과하면 서버에 보낼 값을 돌려준다
  const validation = () => {
    const error = {
      site: !selected.site,
      dong: !selected.dong,
      ho: !selected.ho,
      ageGroup: !selected.ageGroup,
      terms: termsList.some((terms) => terms.requiredFlag && !agreed[terms.termsId]),
    }
    setIsError(error)

    if (error.site || error.dong || error.ho || error.ageGroup || error.terms) {
      return {success: false}
    }
    return {
      success: true,
      value: {
        siteUuid: selected.site.value,
        dong: selected.dong.value,
        ho: selected.ho.value,
        ageGroupCode: selected.ageGroup.value,
        agreedTermsIds: map(
          filter(termsList, (terms) => agreed[terms.termsId]),
          'termsId',
        ),
      },
    }
  }

  return {
    selected,
    agreed,
    isError,
    isAllAgreed,
    siteOptions,
    dongOptions,
    hoOptions,
    ageGroupOptions,
    termsList,
    allTerms: signupOptions?.terms || [],
    handleOnSelect,
    handleOnAgree,
    handleOnAgreeAll,
    validation,
  }
}
