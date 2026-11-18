import React from 'react'
import {Input, Button, Icon} from 'react-xg-ui'
import {useLogin} from '../../helpers'
import {SERVICE_NAME, COPYRIGHT, ADMIN_PATH} from '../../const'

import './AdminLogin.scss'

const PRIMARY = '#12895f'

// 운영자 로그인 (REQ-11-01): 제공받은 계정으로 ID/PW 로그인
function AdminLoginView(props) {
  // 운영자 메인 화면은 6단계에서 연결한다. 그 전까지 /admin 은 운영자 로그인으로 돌아온다
  const {values, isError, isLoading, handleOnChange, login} = useLogin({
    redirectPath: ADMIN_PATH,
  })

  return (
    <div className="admin_container admin_login_container flex_column center gap_20">
      <div className="login_card">
        <div className="login_logo flex center gap_12">
          <Icon id="buildings" width={36} height={36} fill={PRIMARY} />
          <span className="logo_text">{SERVICE_NAME}</span>
          <span className="logo_sub">운영자 시스템</span>
        </div>

        <div className="login_wrap flex_column gap_18">
          <h1 className="login_title">로그인</h1>

          {isError.login && <span className="is_error_alert">{isError.login}</span>}

          <form
            className="login_form flex_column gap_18"
            onSubmit={(e) => {
              // enter
              e.preventDefault()
              login()
            }}>
            <Input
              id="id"
              size="lg"
              label="아이디"
              placeholder="아이디를 입력하세요."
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
            <input type="submit" className="submit_input" tabIndex={-1} />
          </form>

          <Button
            type="primary"
            size="lg"
            className="btn_login"
            onClick={login}
            disabled={isLoading}>
            로그인
          </Button>
          <p className="login_note">※ 제공받은 계정 정보로 로그인합니다.</p>
        </div>
      </div>

      <p className="copyright">{COPYRIGHT}</p>
    </div>
  )
}

export default AdminLoginView
