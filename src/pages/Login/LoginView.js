import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Input, Checkbox, Button, Icon} from 'react-xg-ui'
import {useLogin} from '../../helpers'
import {SERVICE_NAME} from '../../const'

import './Login.scss'

const PRIMARY = '#12895f'

// 참여자 로그인 (REQ-01-01): ID/PW 로그인, 카카오 간편 로그인, 회원가입 이동
function LoginView(props) {
  const navigate = useNavigate()
  // 메인 화면은 5단계에서 연결한다. 그 전까지 '/' 는 로그인으로 돌아온다
  const {values, isError, isKeepLogin, isLoading, setIsKeepLogin, handleOnChange, login} = useLogin({
    redirectPath: '/',
  })
  const [notice, setNotice] = React.useState(null)

  // 카카오 로그인은 받을 준비만 되어 있다 (앱 키가 들어오면 /auth/kakao 로 연결)
  const loginWithKakao = () => {
    setNotice('카카오 로그인은 준비 중입니다.')
  }

  return (
    <div className="app_container login_container flex_column">
      <div className="login_logo flex_column center gap_8">
        <div className="logo_circle flex center">
          <Icon id="buildings" width={40} height={40} fill={PRIMARY} />
        </div>
        <span className="logo_text">{SERVICE_NAME}</span>
      </div>

      <div className="login_wrap mobile_form flex_column gap_14">
        <h1 className="login_title">로그인</h1>

        {isError.login && <span className="is_error_alert">{isError.login}</span>}
        {notice && !isError.login && <span className="is_notice_alert">{notice}</span>}

        <form
          className="login_form flex_column gap_14"
          onSubmit={(e) => {
            // enter
            e.preventDefault()
            login()
          }}>
          <Input
            id="id"
            viewType="mobile"
            size="lg"
            label="아이디"
            placeholder="이메일을 입력하세요."
            isState={isError.id ? 'error' : 'default'}
            errorMessage="아이디를 입력해주세요"
            value={values.id || ''}
            onChange={({id, value}) => handleOnChange(id, value)}
            hasStartAdornment
            startAdornmentEl={<Icon id="person" width={20} height={20} fill={PRIMARY} />}
          />
          <Input
            id="pwd"
            type="password"
            viewType="mobile"
            size="lg"
            label="패스워드"
            placeholder="패스워드를 입력하세요."
            isState={isError.pwd ? 'error' : 'default'}
            errorMessage="패스워드를 입력해주세요"
            value={values.pwd || ''}
            onChange={({id, value}) => handleOnChange(id, value)}
            hasStartAdornment
            startAdornmentEl={<Icon id="lock" width={20} height={20} fill={PRIMARY} />}
            hasHandlePwVisible
            autoComplete="off"
          />
          <Checkbox
            id="keepLogin"
            size="lg"
            checked={isKeepLogin}
            onChange={(e) => setIsKeepLogin(e.target.checked)}>
            로그인 유지
          </Checkbox>
          <input type="submit" className="submit_input" tabIndex={-1} />
        </form>

        <Button
          type="primary"
          size="lg"
          viewType="mobile"
          className="btn_login"
          onClick={login}
          disabled={isLoading}>
          로그인
        </Button>
        <Button
          type="secondary"
          size="lg"
          viewType="mobile"
          className="btn_kakao"
          onClick={loginWithKakao}>
          카카오톡 로그인
        </Button>
        <Button type="line" size="lg" viewType="mobile" onClick={() => navigate('/signup')}>
          회원가입
        </Button>

        <p className="copyright">
          Copyright (C) 2026 (주)라스트애플트리.
          <br />
          All rights reserved.
        </p>
      </div>
    </div>
  )
}

export default LoginView
