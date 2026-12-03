import React from 'react'
import {Input, Select} from 'react-xg-ui'
import {formatBirthDate} from '../../helpers/utility'

import './SignupFields.scss'

// form: helpers/useSignupForm 이 돌려준 값
function SignupFields({form, hint}) {
  const {selected, birthDate, isError, siteOptions, dongOptions, hoOptions, handleOnSelect, handleOnBirthDate} = form

  return (
    <div className="signup_fields flex_column gap_14">
      <Input
        id="birthDate"
        viewType="mobile"
        size="lg"
        label="생년월일"
        placeholder="생년월일 8자리 (예: 19900101)"
        value={formatBirthDate(birthDate)}
        isState={isError.birthDate ? 'error' : 'default'}
        errorMessage={isError.birthDate || ''}
        onChange={({value}) => handleOnBirthDate(value)}
      />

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
    </div>
  )
}

export default SignupFields
