import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Input, Button, Icon} from 'react-xg-ui'
import {useSignupForm, useKakaoLogin, validationOneValue, encryptPassword, getErrorInfo} from '../../helpers'
import {PageHead, SignupFields, TermsAgree, NoticeDialog} from '../../components'

import {useDispatch} from 'react-redux'
import {signupActions} from '../../actions/signup.action'

import './Signup.scss'

const STATUS_PENDING = 'PENDING'

const STEP_TERMS = 'terms'
const STEP_INFO = 'info'

// 회원가입 (REQ-01-02): 약관 동의 → 거주자 확인 정보 입력
function SignupView(props) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const form = useSignupForm()
  const kakao = useKakaoLogin()

  const [step, setStep] = React.useState(STEP_TERMS)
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

  // 통과하면 서버에 보낼 값을 돌려준다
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
      .then((response) => {
        // 사전 등록 명단과 맞지 않으면 관리사무소 확인 중(PENDING)으로 가입된다
        const isPending = response.data && response.data.statusCode === STATUS_PENDING
        setDialog(
          isPending
            ? {
                type: 'info',
                title: '가입 신청이 접수되었습니다',
                desc: '관리사무소 확인 후 이용할 수 있습니다.\n가입한 아이디로 로그인하면 확인 상태를 볼 수 있습니다.',
                onConfirm: () => navigate('/login'),
              }
            : {
                type: 'success',
                title: '가입되었습니다',
                desc: '가입한 아이디로 로그인해 주세요.',
                onConfirm: () => navigate('/login'),
              },
        )
      })
      .catch((e) => {
        const {message} = getErrorInfo(e, '가입하지 못했습니다. 잠시 후 다시 시도해주세요.')
        setErrorMessage(message)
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

  if (step === STEP_TERMS) {
    return (
      <div className="app_container signup_container flex_column">
        <PageHead title="회원가입" onClose={() => navigate('/login')} />

        <div className="signup_wrap mobile_form flex_column gap_14">
          <div>
            <h1 className="signup_title">약관에 동의해 주세요</h1>
            <p className="signup_desc">절전 캠페인 서비스를 이용하려면 아래 내용에 동의가 필요합니다.</p>
          </div>

          <TermsAgree form={form} />

          <Button
            id="termsNext"
            type="primary"
            size="lg"
            viewType="mobile"
            onClick={() => setStep(STEP_INFO)}
            disabled={!form.isRequiredAgreed}>
            동의하고 계속하기
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="app_container signup_container flex_column">
      <PageHead title="회원가입" onBack={() => setStep(STEP_TERMS)} onClose={() => navigate('/login')} />

      <div className="signup_wrap mobile_form flex_column gap_14">
        <div className="avatar flex center">
          <Icon id="person" width={38} height={38} fill="#12895f" />
        </div>

        <Input
          {...inputProps('userName')}
          label="이름"
          placeholder="정확한 이름을 입력하세요"
        />
        <Input {...inputProps('userId')} label="아이디" placeholder="이메일을 입력하세요" />
        <Input
          {...inputProps('mobileNumber')}
          type="phone"
          label="전화번호"
          placeholder="휴대전화 번호를 입력하세요"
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
          hint="이름, 생년월일, 동·호수가 관리사무소에 사전 등록된 정보와 같으면 바로 가입됩니다. 다르면 관리사무소 확인 후 이용할 수 있습니다."
        />

        {errorMessage && <span className="is_error_alert">{errorMessage}</span>}

        <Button type="primary" size="lg" viewType="mobile" onClick={signup} disabled={isLoading}>
          회원가입
        </Button>
        <Button
          type="secondary"
          size="lg"
          viewType="mobile"
          className="btn_kakao"
          onClick={kakao.startKakao}
          disabled={kakao.isLoading}>
          카카오로 간편 가입
        </Button>
      </div>

      <NoticeDialog isShow={!!dialog} {...dialog} />
      <NoticeDialog isShow={!!kakao.dialog} {...kakao.dialog} />
    </div>
  )
}

export default SignupView
