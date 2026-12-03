import React from 'react'
import {filter, find, map} from 'lodash-es'
import {useDispatch, useSelector, shallowEqual} from 'react-redux'
import {signupActions} from '../actions/signup.action'
import {checkBirthDate} from './utility'

// 일반 가입과 카카오 가입이 함께 쓰는 입력 묶음. termsTypes: 화면에 보여줄 약관 종류
export default function useSignupForm({termsTypes = ['SERVICE', 'PRIVACY', 'MARKETING']} = {}) {
  const dispatch = useDispatch()

  const {signupOptions, householdOptions} = useSelector((state) => {
    return state['signup.action']
  }, shallowEqual)

  const [selected, setSelected] = React.useState({site: null, dong: null, ho: null})
  // 숫자만 8자리까지 담는다 (19900101)
  const [birthDate, setBirthDate] = React.useState('')
  const [agreed, setAgreed] = React.useState({})
  // 약관이 아니라 화면에서만 받고, 서버는 생년월일로 다시 확인한다
  const [isAgeChecked, setIsAgeChecked] = React.useState(false)
  const [isError, setIsError] = React.useState({})

  React.useEffect(() => {
    dispatch(signupActions.getSignupOptions())
  }, [])

  const siteOptions = React.useMemo(
    () => map(signupOptions?.sites || [], (site) => ({name: site.siteName, value: site.siteUuid})),
    [signupOptions],
  )
  const termsList = React.useMemo(
    () => filter(signupOptions?.terms || [], (terms) => termsTypes.indexOf(terms.termsTypeCode) > -1),
    [signupOptions],
  )

  React.useEffect(() => {
    if (!selected.site && siteOptions.length > 0) {
      setSelected((state) => ({...state, site: siteOptions[0]}))
    }
  }, [siteOptions])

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
      ...(id === 'site' && {dong: null, ho: null}),
      ...(id === 'dong' && {ho: null}),
    }))
    setIsError((state) => ({...state, [id]: false}))
  }

  const handleOnBirthDate = (value) => {
    setBirthDate(String(value || '').replace(/\D/g, '').slice(0, 8))
    setIsError((state) => ({...state, birthDate: false}))
  }

  const handleOnAgree = (termsId, checked) => {
    setAgreed((state) => ({...state, [termsId]: checked}))
    setIsError((state) => ({...state, terms: false}))
  }

  const handleOnAgeCheck = (checked) => {
    setIsAgeChecked(checked)
    setIsError((state) => ({...state, terms: false}))
  }

  const isAllAgreed = termsList.length > 0 && termsList.every((terms) => agreed[terms.termsId]) && isAgeChecked
  const isRequiredAgreed =
    termsList.length > 0 && termsList.every((terms) => !terms.requiredFlag || agreed[terms.termsId]) && isAgeChecked
  const handleOnAgreeAll = (checked) => {
    const next = {}
    termsList.forEach((terms) => {
      next[terms.termsId] = checked
    })
    setAgreed(next)
    setIsAgeChecked(checked)
    setIsError((state) => ({...state, terms: false}))
  }

  const validation = () => {
    const birth = checkBirthDate(birthDate)
    const error = {
      site: !selected.site,
      dong: !selected.dong,
      ho: !selected.ho,
      birthDate: birth.error || false,
      terms: !isRequiredAgreed,
    }
    setIsError(error)

    if (error.site || error.dong || error.ho || error.birthDate || error.terms) {
      return {success: false}
    }
    return {
      success: true,
      value: {
        siteUuid: selected.site.value,
        dong: selected.dong.value,
        ho: selected.ho.value,
        birthDate: birth.value,
        agreedTermsIds: map(
          filter(termsList, (terms) => agreed[terms.termsId]),
          'termsId',
        ),
      },
    }
  }

  return {
    selected,
    birthDate,
    agreed,
    isAgeChecked,
    isError,
    isAllAgreed,
    isRequiredAgreed,
    siteOptions,
    dongOptions,
    hoOptions,
    termsList,
    allTerms: signupOptions?.terms || [],
    handleOnSelect,
    handleOnBirthDate,
    handleOnAgree,
    handleOnAgeCheck,
    handleOnAgreeAll,
    validation,
  }
}
