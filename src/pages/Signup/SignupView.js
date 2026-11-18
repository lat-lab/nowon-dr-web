import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Input, Button, Icon} from 'react-xg-ui'
import {useSignupForm, validationOneValue, encryptPassword, getErrorInfo} from '../../helpers'
import {PageHead, SignupFields, TermsAgree, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {signupActions} from '../../actions/signup.action'

import './Signup.scss'

// 서버 오류 코드
const ERROR_NOT_MATCHED = 'E0101' // 거주자 명단 불일치
const ERROR_ALREADY_JOINED = 'E0102' // 이미 가입된 세대

// 회원가입 (REQ-01-02): 거주자 확인 정보 입력 + 약관 동의. 관리사무소 거주자 명단과 대조한다
function SignupView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const form = useSignupForm()

  const [values, setValues] = React.useState({
    userName: '',
    userId: '',
    mobileNumber: '',
    pwd: '',
    pwdConfirm: '',
  })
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

  // 입력값 검증. 통과하면 서버에 보낼 값을 돌려준다
  const validation = () => {
    const error = {}

    const userName = (values.userName || '').trim()
    if (!userName) error.userName = '이름을 입력해주세요'

    const email = validationOneValue((values.userId || '').trim(), 'email', true)
    if (!email.success) error.userId = values.userId ? '이메일 형식을 확인해주세요' : '이메일을 입력해주세요'

    const phone = validationOneValue(values.mobileNumber, 'phone', true)
    const isMobile = phone.success && /^01[016789]\d{7,8}$/.test(phone.value)
    if (!isMobile) {
      error.mobileNumber = values.mobileNumber ? '휴대전화 번호를 확인해주세요' : '전화번호를 입력해주세요'
    }

    const pwd = values.pwd || ''
    if (!pwd) error.pwd = '비밀번호를 입력해주세요'
    else if (pwd.length < 8) error.pwd = '비밀번호는 8자 이상으로 입력해주세요'

    if (!values.pwdConfirm) error.pwdConfirm = '비밀번호를 한 번 더 입력해주세요'
    else if (values.pwdConfirm !== pwd) error.pwdConfirm = '비밀번호가 일치하지 않습니다'

    setIsError(error)
    const formResult = form.validation()

    if (Object.keys(error).length > 0 || !formResult.success) return null
    return {
      userName,
      userId: email.value,
      mobileNumber: phone.value,
      pwd: encryptPassword(pwd),
      ...formResult.value,
    }
  }

  const signup = () => {
    if (isLoading) return
    setErrorMessage(null)

    const param = validation()
    if (!param) return

    setIsLoading(true)
    dispatch(signupActions.postSignup(param))
      .unwrap()
      .then(() => {
        setDialog({
          type: 'success',
          title: '가입되었습니다',
          desc: '가입한 아이디로 로그인해 주세요.',
          onConfirm: () => navigate('/login'),
        })
      })
      .catch((e) => {
        const {code, message} = getErrorInfo(e, '가입하지 못했습니다. 잠시 후 다시 시도해주세요.')
        if (code === ERROR_NOT_MATCHED) {
          setDialog({
            type: 'warning',
            title: '거주자 명단과 일치하지 않습니다',
            desc: '입력한 이름, 동·호수, 전화번호를 다시 확인해 주세요.\n정보가 맞다면 관리사무소에 문의해 주세요.',
            onConfirm: () => setDialog(null),
          })
        } else if (code === ERROR_ALREADY_JOINED) {
          setDialog({
            type: 'warning',
            title: '이미 가입된 세대입니다',
            desc: '한 세대에는 계정 하나만 만들 수 있습니다.\n가입한 적이 없다면 관리사무소에 문의해 주세요.',
            onConfirm: () => setDialog(null),
          })
        } else {
          setErrorMessage(message)
        }
      })
      .finally(() => setIsLoading(false))
  }

  const inputProps = (id) => ({
    id,
    viewType: 'mobile',
    size: 'lg',
    value: values[id] || '',
    isState: isError[id] ? 'error' : 'default',
    errorMessage: isError[id] || '',
    onChange: ({id, value}) => handleOnChange(id, value),
  })

  return (
    <div className="app_container signup_container flex_column">
      <PageHead title="회원가입" onClose={() => navigate('/login')} />

      <div className="signup_wrap mobile_form flex_column gap_14">
        <div className="avatar flex center">
          <Icon id="person" width={38} height={38} fill="#12895f" />
        </div>

        <Input
          {...inputProps('userName')}
          label="이름"
          placeholder="세대주와 동일한 정확한 이름을 입력하세요"
        />
        <Input {...inputProps('userId')} label="아이디" placeholder="이메일을 입력하세요" />
        <Input
          {...inputProps('mobileNumber')}
          type="phone"
          label="전화번호"
          placeholder="관리사무소에 등록된 휴대전화 번호"
        />
        <Input
          {...inputProps('pwd')}
          type="password"
          label="비밀번호"
          placeholder="비밀번호를 입력하세요 (8자 이상)"
          hasHandlePwVisible
          autoComplete="new-password"
        />
        <Input
          {...inputProps('pwdConfirm')}
          type="password"
          label="비밀번호 확인"
          placeholder="비밀번호를 한 번 더 입력하세요"
          hasHandlePwVisible
          autoComplete="new-password"
        />

        <SignupFields
          form={form}
          hint="이름, 동·호수, 전화번호가 관리사무소 거주자 명단과 일치해야 회원가입이 됩니다."
        />
        <TermsAgree form={form} />

        {errorMessage && <span className="is_error_alert">{errorMessage}</span>}

        <Button type="primary" size="lg" viewType="mobile" onClick={signup} disabled={isLoading}>
          회원가입
        </Button>
        <Button
          type="secondary"
          size="lg"
          viewType="mobile"
          className="btn_kakao"
          onClick={() => navigate('/kakao/consent')}>
          카카오로 간편 가입
        </Button>
      </div>

      <NoticeDialog isShow={!!dialog} {...dialog} />
    </div>
  )
}

export default SignupView
