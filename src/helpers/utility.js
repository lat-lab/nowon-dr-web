import cryptojs from 'crypto-js'
import {join, split, round} from 'lodash-es'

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

// 01012345678 -> 010-1234-5678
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

// 화면에서 MD5 로 한 번 바꿔 보내고, 서버가 BCrypt 로 저장·대조한다
export const encryptPassword = (value) => cryptojs.MD5(String(value).replace(/\s/gi, '')).toString()

// 돌려주는 값: {success, value} 또는 {success: false, msg}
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

// 서버 응답({status, code, data:{code, ko, en}})이 있으면 그대로, 응답이 없으면(네트워크 오류 등) data 가 null
export const toRejectValue = (e) =>
  e.response && e.response.data && typeof e.response.data === 'object'
    ? e.response.data
    : {status: 'ERROR', code: e.response ? e.response.status : 0, data: null}

export const getErrorInfo = (e, defaultMessage = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.') => ({
  code: (e && e.data && e.data.code) || null,
  message: (e && e.data && e.data.ko) || defaultMessage,
})

export const LOAD_ERROR_MESSAGE = '목록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'

// 값이 없으면 '-'. digits: 소수 자릿수 (끝자리 0 은 떼어낸다)
export const formatNumber = (value, digits = 1) => {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '-'
  return convertThousandSeparator(Number(Number(value).toFixed(digits)), false, digits)
}

// 계측값이 0.1~3kW 수준으로 작아 소수 둘째 자리까지 보여준다
export const formatKw = (value) => formatNumber(value, 2)

// 비·눈이 오면(precipitationCode 1~4) 강수 형태를, 아니면 하늘 상태를 쓴다
const PRECIPITATION_NAME = {1: '비', 2: '비·눈', 3: '눈', 4: '소나기'}
const SKY_NAME = {1: '맑음', 3: '구름많음', 4: '흐림'}
export const weatherName = (weather) =>
  weather ? PRECIPITATION_NAME[weather.precipitationCode] || SKY_NAME[weather.skyCode] || null : null

// 예: '맑음 · 습도 45%'. 날씨 정보가 없으면 '-'
export const weatherHint = (weather) => {
  if (!weather) return '-'
  const hasHumidity = weather.humidity !== null && weather.humidity !== undefined
  const parts = [weatherName(weather), hasHumidity ? `습도 ${formatNumber(weather.humidity, 0)}%` : null]
  return parts.filter(Boolean).join(' · ') || '-'
}

export const formatWon = (value) => formatNumber(value, 0)

// 'yyyy-MM-dd' 또는 'yyyy-MM-ddTHH:mm:ss' -> 'yyyy.MM.dd'
export const formatDate = (value) => (value ? String(value).slice(0, 10).replace(/-/g, '.') : '-')

// 'yyyy-MM-ddTHH:mm:ss' -> 'HH:mm'
export const formatTime = (value) => (value ? String(value).slice(11, 16) : '-')

export const formatMinutes = (minutes) => {
  if (minutes === null || minutes === undefined) return '-'
  if (minutes < 60) return `${minutes}분`
  const hour = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hour}시간 ${rest}분` : `${hour}시간`
}

// 만 나이. 서버(BirthDate.MIN_AGE)와 같아야 한다
export const SIGNUP_MIN_AGE = 14

// 숫자 8자리까지 -> 1990.01.01 모양
export const formatBirthDate = (digits) =>
  [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean).join('.')

// 8자리(19900101)가 맞으면 {value: '1990-01-01'}, 아니면 {error: 안내 글}. 운영자가 명단에 넣을 때는 minAge 0
export const checkBirthDate = (digits, today = new Date(), minAge = SIGNUP_MIN_AGE) => {
  if (!digits) return {error: '생년월일을 입력해주세요'}

  const year = Number(digits.slice(0, 4))
  const month = Number(digits.slice(4, 6))
  const day = Number(digits.slice(6, 8))
  const date = new Date(year, month - 1, day)
  const isRealDate =
    digits.length === 8 &&
    year >= 1900 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  if (!isRealDate || date > today) return {error: '생년월일 8자리를 확인해주세요 (예: 19900101)'}

  if (new Date(year + minAge, month - 1, day) > today) {
    return {error: `만 ${minAge}세 이상만 가입할 수 있습니다`}
  }
  return {value: `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`}
}

export const downloadBlob = (blob, disposition, fallbackName) => {
  const matched = /filename\*=UTF-8''([^;]+)/i.exec(disposition || '')
  let fileName = fallbackName
  try {
    if (matched) fileName = decodeURIComponent(matched[1])
  } catch (e) {
    // 서버가 준 이름을 풀지 못하면 화면에서 만든 이름을 쓴다
  }
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
