import React from 'react'
import {useNavigate} from 'react-router-dom'
import {Button, Icon} from 'react-xg-ui'

import './Signup.scss'

// 회원가입 (REQ-01-02) 자리 화면. 입력 항목과 거주자 명단 대조는 2단계에서 만든다
function SignupView(props) {
  const navigate = useNavigate()

  return (
    <div className="app_container signup_container flex_column">
      <div className="page_head flex center">
        회원가입
        <a className="btn_close" onClick={() => navigate('/login')}>
          <Icon id="close24" viewBox="0 0 24 24" width={24} height={24} fill="#16261e" />
        </a>
      </div>
      <div className="signup_wrap mobile_form flex_column center gap_16">
        <div className="avatar flex center">
          <Icon id="person" width={38} height={38} fill="#12895f" />
        </div>
        <p className="title">회원가입은 준비 중입니다.</p>
        <p className="desc">
          관리사무소 거주자 명단의 이름, 동·호수, 전화번호와 대조하는 가입 화면이 곧 열립니다.
        </p>
        <Button type="line" size="lg" viewType="mobile" onClick={() => navigate('/login')}>
          로그인으로 돌아가기
        </Button>
      </div>
    </div>
  )
}

export default SignupView
