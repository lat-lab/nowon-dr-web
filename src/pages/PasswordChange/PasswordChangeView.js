import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Input, Button} from 'react-xg-ui'
import {encryptPassword, getErrorInfo} from '../../helpers'
import {PageHead, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {authActions} from '../../actions/auth.action'

import './PasswordChange.scss'

// 서버 오류 코드: 기존 비밀번호 불일치
const ERROR_INVALID_CURRENT_PASSWD = 'E0105'
const MIN_PASSWORD_LENGTH = 8

// 비밀번호 변경 (REQ-02-03)
function PasswordChangeView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [values, setValues] = React.useState({currentPwd: '', newPwd: '', newPwdConfirm: ''})
  const [isError, setIsError] = React.useState({})
  const [errorMessage, setErrorMessage] = React.useState(null)
  const [dialog, setDialog] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const handleOnChange = (id, value) => {
    setValues((state) => ({...state, [id]: value}))
    if (isError[id]) {
      setIsError((state) => ({...state, [id]: false}))
    }
  }

  const validation = () => {
    const error = {}
    if (!values.currentPwd) error.currentPwd = '기존 비밀번호를 입력해주세요'

    if (!values.newPwd) error.newPwd = '새 비밀번호를 입력해주세요'
    else if (values.newPwd.length < MIN_PASSWORD_LENGTH) error.newPwd = '비밀번호는 8자 이상으로 입력해주세요'
    else if (values.newPwd === values.currentPwd) error.newPwd = '기존 비밀번호와 다른 비밀번호를 입력해주세요'

    if (!values.newPwdConfirm) error.newPwdConfirm = '새 비밀번호를 한 번 더 입력해주세요'
    else if (values.newPwdConfirm !== values.newPwd) error.newPwdConfirm = '비밀번호가 일치하지 않습니다'

    setIsError(error)
    return Object.keys(error).length === 0
  }

  const changePassword = () => {
    if (isLoading) return
    setErrorMessage(null)
    if (!validation()) return

    setIsLoading(true)
    dispatch(
      authActions.putPassword({
        currentPwd: encryptPassword(values.currentPwd),
        newPwd: encryptPassword(values.newPwd),
      }),
    )
      .unwrap()
      .then(() => {
        setDialog({
          type: 'success',
          title: '비밀번호를 변경했습니다',
          onConfirm: () => navigate('/settings'),
        })
      })
      .catch((e) => {
        const {code, message} = getErrorInfo(e, '비밀번호를 변경하지 못했습니다. 잠시 후 다시 시도해주세요.')
        if (code === ERROR_INVALID_CURRENT_PASSWD) setIsError((state) => ({...state, currentPwd: message}))
        else setErrorMessage(message)
      })
      .finally(() => setIsLoading(false))
  }

  const inputProps = (id) => ({
    id,
    type: 'password',
    viewType: 'mobile',
    size: 'lg',
    value: values[id] || '',
    isState: isError[id] ? 'error' : 'default',
    errorMessage: isError[id] || '',
    onChange: ({id, value}) => handleOnChange(id, value),
    hasHandlePwVisible: true,
  })

  return (
    <>
      <PageHead title="비밀번호 변경" onBack={() => navigate('/settings')} />

      <form
        className="app_body password_container mobile_form flex_column flex_grow"
        onSubmit={(e) => {
          // enter
          e.preventDefault()
          changePassword()
        }}>
        <Input
          {...inputProps('currentPwd')}
          label="기존 비밀번호"
          placeholder="기존 비밀번호를 입력하세요"
          autoComplete="current-password"
        />
        <Input
          {...inputProps('newPwd')}
          label="새 비밀번호"
          placeholder="새 비밀번호를 입력하세요 (8자 이상)"
          autoComplete="new-password"
        />
        <Input
          {...inputProps('newPwdConfirm')}
          label="새 비밀번호 확인"
          placeholder="새 비밀번호를 한 번 더 입력하세요"
          autoComplete="new-password"
        />

        {errorMessage && <span className="is_error_alert">{errorMessage}</span>}

        <div className="flex_grow" />
        <Button type="primary" size="lg" viewType="mobile" onClick={changePassword} disabled={isLoading}>
          변경하기
        </Button>
      </form>

      <NoticeDialog isShow={!!dialog} {...dialog} />
    </>
  )
}

export default PasswordChangeView
