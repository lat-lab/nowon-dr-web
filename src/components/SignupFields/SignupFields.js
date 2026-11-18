import React from 'react'
import {Select} from 'react-xg-ui'

import './SignupFields.scss'

// 가입 화면의 선택 묶음: 내 아파트, 동, 호수, 연령대
//  - form: helpers/useSignupForm 이 돌려준 값
//  - hint: 동·호수 아래에 보여줄 안내 문구
function SignupFields({form, hint}) {
  const {selected, isError, siteOptions, dongOptions, hoOptions, ageGroupOptions, handleOnSelect} = form

  return (
    <div className="signup_fields flex_column gap_14">
      <div className="field">
        <p className="field_label">내 아파트</p>
        <Select
          size="lg"
          viewType="mobile"
          placeholder="아파트를 선택하세요"
          options={siteOptions}
          value={selected.site}
          onChange={(item) => handleOnSelect('site', item)}
          isState={isError.site ? 'error' : undefined}
          errorMessage="아파트를 선택해주세요"
        />
      </div>

      <div className="flex gap_10">
        <div className="field flex_grow width_0">
          <p className="field_label">동</p>
          <Select
            size="lg"
            viewType="mobile"
            placeholder="동"
            options={dongOptions}
            value={selected.dong}
            onChange={(item) => handleOnSelect('dong', item)}
            isState={isError.dong ? 'error' : undefined}
            errorMessage="동을 선택해주세요"
          />
        </div>
        <div className="field flex_grow width_0">
          <p className="field_label">호수</p>
          <Select
            size="lg"
            viewType="mobile"
            placeholder="호수"
            options={hoOptions}
            value={selected.ho}
            onChange={(item) => handleOnSelect('ho', item)}
            isState={isError.ho ? 'error' : undefined}
            errorMessage="호수를 선택해주세요"
          />
        </div>
      </div>

      {hint && <p className="field_hint">{hint}</p>}

      <div className="field">
        <p className="field_label">연령대</p>
        <Select
          size="lg"
          viewType="mobile"
          placeholder="연령대를 선택하세요"
          options={ageGroupOptions}
          value={selected.ageGroup}
          onChange={(item) => handleOnSelect('ageGroup', item)}
          isState={isError.ageGroup ? 'error' : undefined}
          errorMessage="연령대를 선택해주세요"
        />
      </div>
    </div>
  )
}

export default SignupFields
