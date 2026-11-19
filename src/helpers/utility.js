import cryptojs from 'crypto-js'
import {join, split, round} from 'lodash-es'

// 천 단위 구분 기호 (예: 14300 -> 14,300)
export const convertThousandSeparator = (number, unit = false, roundPosition = 2) => {
  if (!number && number !== 0) return number
  const convertNumber = unit ? number / unit : number
  const str = split(round(convertNumber, roundPosition), '.')
  str[0] = str[0]
    .toString()
    .replace(/[^0-9]/g, '')
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  if (String(convertNumber).indexOf('.') > -1) {
    return convertNumber < 0 ? '-' + join(str, '.') : join(str, '.')
  } else {
    return convertNumber < 0 ? '-' + str[0] : str[0]
  }
}

// 전화번호 하이픈 표기 (예: 01012345678 -> 010-1234-5678)
export const makePhoneNumber = (value) => {
  if (!value) return value
  const currentValue = value.replace(/[^\d]/g, '')
  const cvLength = currentValue.length

  if (cvLength < 4) return currentValue
  if (cvLength < 7) return `${currentValue.slice(0, 3)}-${currentValue.slice(3)}`
  if (cvLength < 10)
    return `${currentValue.slice(0, 2)}-${currentValue.slice(2, 5)}-${currentValue.slice(5, 9)}`
  if (cvLength < 11)
    return `${currentValue.slice(0, 3)}-${currentValue.slice(3, 6)}-${currentValue.slice(6, 10)}`
  return `${currentValue.slice(0, 3)}-${currentValue.slice(3, 7)}-${currentValue.slice(7, 11)}`
}

// 비밀번호는 화면에서 MD5 로 한 번 바꿔 보내고, 서버가 BCrypt 로 저장·대조한다 (ems 와 같은 방식)
export const encryptPassword = (value) => cryptojs.MD5(String(value).replace(/\s/gi, '')).toString()

// 값 하나를 종류에 맞게 검증한다. {success, value} 또는 {success: false, msg}
export const validationOneValue = (value, type = null, isRequired) => {
  if (isRequired && type !== 'checkbox' && (!value || value === '')) {
    return {success: false, msg: '값을 입력해주세요.'}
  } else {
    if (value) {
      switch (type) {
        case 'number':
          return {
            success: true,
            value: typeof value === 'string' ? Number(value.replace(/,/g, '')) : value,
          }
        case 'password': {
          const passwordRegExp = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#*.]).{8,}$/
          if (passwordRegExp.test(value)) {
            return {success: true, value: encryptPassword(value)}
          } else {
            return {
              success: false,
              msg: '영문 대소문자, 특수문자, 숫자를 모두 포함한 8자 이상으로 입력해주세요.',
            }
          }
        }
        case 'select':
          return {success: true, value: value.value || value.value === 0 ? value.value : null}
        case 'phone': {
          const convertPhoneNumber = value.indexOf('-') > -1 ? value : makePhoneNumber(value)
          if (/\d{3}-\d{3,4}-\d{4}/g.test(convertPhoneNumber)) {
            return {success: true, value: convertPhoneNumber.replace(/\s/gi, '').replace(/-/g, '')}
          } else {
            return {success: false, msg: '연락처를 확인해주세요.'}
          }
        }
        case 'email':
          if (/^[a-zA-Z0-9+\-_.]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/.test(value)) {
            return {success: true, value: value.replace(/\s/gi, '')}
          } else {
            return {success: false, msg: '이메일을 확인해주세요.'}
          }
        default:
          return {
            success: true,
            value: typeof value === 'string' ? value.replace(/\s/gi, '') : value,
          }
      }
    } else {
      if (type === 'checkbox') {
        return {success: true, value: Boolean(value)}
      }
      return {success: true, value: value === '' ? undefined : value}
    }
  }
}

// 서버 오류 응답을 화면에서 같은 모양으로 다룰 수 있게 한다
//  - 서버가 준 응답({status, code, data:{code, ko, en}})이 있으면 그대로
//  - 서버가 응답하지 않을 때(네트워크 오류 등)는 data 가 null
export const toRejectValue = (e) =>
  e.response && e.response.data && typeof e.response.data === 'object'
    ? e.response.data
    : {status: 'ERROR', code: e.response ? e.response.status : 0, data: null}

// 서버 오류에서 보여줄 문구와 오류 코드를 꺼낸다
export const getErrorInfo = (e, defaultMessage = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.') => ({
  code: (e && e.data && e.data.code) || null,
  message: (e && e.data && e.data.ko) || defaultMessage,
})

// ---------- 화면 표시용 ----------
// 숫자를 천 단위 구분 기호와 함께 보여준다. 값이 없으면 '-'
//  - digits: 소수 자릿수 (끝자리 0 은 떼어낸다. 예: 78.0 -> 78, 81.3 -> 81.3)
export const formatNumber = (value, digits = 1) => {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '-'
  return convertThousandSeparator(Number(Number(value).toFixed(digits)), false, digits)
}

// 금액 (원 단위 정수). 값이 없으면 '-'
export const formatWon = (value) => formatNumber(value, 0)

// 'yyyy-MM-dd' 또는 'yyyy-MM-ddTHH:mm:ss' -> 'yyyy.MM.dd'
export const formatDate = (value) => (value ? String(value).slice(0, 10).replace(/-/g, '.') : '-')

// 'yyyy-MM-ddTHH:mm:ss' -> 'HH:mm'
export const formatTime = (value) => (value ? String(value).slice(11, 16) : '-')

// 남은 시간(분)을 읽기 쉽게 (예: 35 -> '35분', 95 -> '1시간 35분')
export const formatMinutes = (minutes) => {
  if (minutes === null || minutes === undefined) return '-'
  if (minutes < 60) return `${minutes}분`
  const hour = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hour}시간 ${rest}분` : `${hour}시간`
}
