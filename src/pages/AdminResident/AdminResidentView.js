import React from 'react'
import moment from 'moment'
import {find, map} from 'lodash-es'
import {useOutletContext} from 'react-router-dom'
import {Button, Input, Select, Datepicker, Icon} from 'react-xg-ui'
import {
  formatNumber,
  formatDate,
  formatBirthDate,
  checkBirthDate,
  makePhoneNumber,
  validationOneValue,
  getErrorInfo,
  downloadBlob,
  LOAD_ERROR_MESSAGE,
} from '../../helpers'
import {AdminTable, Pagination, StatusBadge, AdminModal} from '../../components'
import {TitleRight} from '../Admin'
import ImportModal from './ImportModal'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'
import {signupActions} from '../../actions/signup.action'

import './AdminResident.scss'

const LIMIT = 10
const NAME_MAX = 20

const JOINED_OPTIONS = [
  {name: '가입 여부: 전체', value: 'ALL'},
  {name: '가입 여부: 가입', value: 'JOINED'},
  {name: '가입 여부: 미가입', value: 'NOT_JOINED'},
]

// residentId 가 있으면 수정, joined 는 그 줄로 가입한 계정이 있는지. birthDate 는 숫자 8자리 (19850315)
const EMPTY_FORM = {
  residentId: null,
  joined: false,
  dong: null,
  ho: null,
  residentName: '',
  birthDate: '',
  mobileNumber: '',
  consentDate: null,
}

const dongHo = (row) => (row.dong ? `${row.dong}동 ${row.ho}호` : '-')
const toOption = (value) => ({name: value, value})

// 운영자 사전 등록 명단: 관리사무소가 정보제공 동의를 받은 주민을 미리 넣어 두는 명단
//  - 가입할 때 입력한 이름·생년월일·동·호수가 명단의 한 줄과 맞으면 바로 승인된다 (전화번호는 대조하지 않는다)
function AdminResidentView(props) {
  const dispatch = useDispatch()
  const {loginUserInfo} = useOutletContext()

  // 입력 중인 조회 조건과, "조회"를 눌러 적용된 조회 조건
  const [keyword, setKeyword] = React.useState('')
  const [joined, setJoined] = React.useState(JOINED_OPTIONS[0])
  const [applied, setApplied] = React.useState({keyword: '', joined: 'ALL'})

  const [data, setData] = React.useState(null) // {result, total}
  const [page, setPage] = React.useState(0)
  // {dongs: [{dong, hos}]}
  const [householdOptions, setHouseholdOptions] = React.useState(null)

  const [form, setForm] = React.useState(null)
  const [formError, setFormError] = React.useState(null)
  const [deleteTarget, setDeleteTarget] = React.useState(null)
  const [deleteError, setDeleteError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isShowImport, setIsShowImport] = React.useState(false)
  const [templateError, setTemplateError] = React.useState(null)
  const [loadError, setLoadError] = React.useState(null)
  const [optionsError, setOptionsError] = React.useState(null)

  const getResidents = (nextPage, condition = applied) =>
    dispatch(adminActions.getResidents({page: nextPage, limit: LIMIT, ...condition}))
      .unwrap()
      .then((response) => {
        const result = response.data
        // 삭제로 마지막 페이지의 줄이 모두 빠졌으면 앞 페이지를 읽는다
        if (nextPage > 0 && (!result.result || result.result.length === 0)) {
          return getResidents(nextPage - 1, condition)
        }
        setData(result)
        setPage(nextPage)
        setLoadError(null)
      })
      .catch(() => setLoadError(LOAD_ERROR_MESSAGE))

  React.useEffect(() => {
    getResidents(0)
  }, [])

  React.useEffect(() => {
    if (!loginUserInfo?.siteUuid) return
    dispatch(signupActions.getSignupHouseholds(loginUserInfo.siteUuid))
      .unwrap()
      .then((response) => {
        setHouseholdOptions(response.data)
        setOptionsError(null)
      })
      .catch(() => setOptionsError('동·호수 목록을 불러오지 못했습니다. 화면을 새로 고친 뒤 다시 시도해주세요.'))
  }, [loginUserInfo?.siteUuid])

  const search = () => {
    const condition = {keyword: keyword.trim(), joined: joined.value}
    setApplied(condition)
    getResidents(0, condition)
  }

  const dongOptions = map(householdOptions?.dongs || [], (item) => toOption(item.dong))
  const hoOptions = map(find(householdOptions?.dongs || [], {dong: form?.dong?.value})?.hos || [], toOption)

  const openAdd = () => {
    setFormError(null)
    setForm(EMPTY_FORM)
  }
  const openEdit = (row) => {
    setFormError(null)
    setForm({
      residentId: row.residentId,
      joined: !!row.joined,
      dong: toOption(row.dong),
      ho: toOption(row.ho),
      residentName: row.residentName || '',
      birthDate: (row.birthDate || '').replace(/\D/g, ''),
      mobileNumber: makePhoneNumber(row.mobileNumber) || '',
      consentDate: row.consentDate ? moment(row.consentDate, 'YYYY-MM-DD').toDate() : null,
    })
  }
  const closeForm = () => {
    if (isLoading) return
    setForm(null)
  }
  const setFormValue = (id, value) => setForm((state) => (state ? {...state, [id]: value} : state))

  const isEdit = !!form?.residentId
  // 가입한 사람의 세대(동·호수)는 바꿀 수 없다
  const isHouseholdLocked = isEdit && !!form?.joined

  const saveResident = () => {
    if (isLoading) return
    if (!form.dong || !form.ho) {
      setFormError('동·호수를 선택해주세요.')
      return
    }
    const residentName = form.residentName.trim()
    if (!residentName) {
      setFormError('이름을 입력해주세요.')
      return
    }
    if (residentName.length > NAME_MAX) {
      setFormError(`이름은 ${NAME_MAX}자까지 입력할 수 있습니다.`)
      return
    }
    // 가입 화면과 같은 모양(8자리)으로 받고 나이는 보지 않는다
    const birth = checkBirthDate(form.birthDate, new Date(), 0)
    if (birth.error) {
      setFormError(`${birth.error}.`)
      return
    }
    // 가입 화면과 같은 기준으로 휴대전화 번호를 확인한다
    const phone = validationOneValue(form.mobileNumber, 'phone', true)
    if (!phone.success || !/^01[016789]\d{7,8}$/.test(phone.value)) {
      setFormError(form.mobileNumber ? '휴대전화 번호를 확인해주세요.' : '전화번호를 입력해주세요.')
      return
    }
    const consentDate = form.consentDate ? moment(form.consentDate).format('YYYY-MM-DD') : null

    setIsLoading(true)
    setFormError(null)
    dispatch(
      isEdit
        ? adminActions.putResident({
            residentId: form.residentId,
            dong: form.dong.value,
            ho: form.ho.value,
            residentName,
            birthDate: birth.value,
            mobileNumber: phone.value,
            consentDate,
          })
        : adminActions.postResident({
            dong: form.dong.value,
            ho: form.ho.value,
            residentName,
            birthDate: birth.value,
            mobileNumber: phone.value,
            consentDate,
          }),
    )
      .unwrap()
      .then(() => {
        setForm(null)
        getResidents(page)
      })
      .catch((e) => setFormError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const downloadTemplate = () => {
    setTemplateError(null)
    dispatch(adminActions.getResidentTemplate())
      .unwrap()
      .then(({blob, disposition}) => downloadBlob(blob, disposition, '사전등록명단_양식.xlsx'))
      .catch(() => setTemplateError('양식을 내려받지 못했습니다. 잠시 후 다시 시도해주세요.'))
  }

  const confirmDelete = () => {
    if (isLoading) return
    setIsLoading(true)
    setDeleteError(null)
    dispatch(adminActions.deleteResident(deleteTarget.residentId))
      .unwrap()
      .then(() => {
        setDeleteTarget(null)
        getResidents(page)
      })
      .catch((e) => setDeleteError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const headers = [
    {key: 'dongHo', title: '동·호수', render: dongHo},
    {key: 'residentName', title: '이름'},
    {key: 'birthDate', title: '생년월일', render: (row) => formatDate(row.birthDate)},
    {key: 'mobileNumber', title: '전화번호', render: (row) => makePhoneNumber(row.mobileNumber)},
    {key: 'consentDate', title: '동의일', render: (row) => formatDate(row.consentDate)},
    {
      key: 'joined',
      title: '가입 여부',
      render: (row) => <StatusBadge kind={row.joined ? 'ing' : 'off'}>{row.joined ? '가입' : '미가입'}</StatusBadge>,
    },
    {
      key: 'userId',
      title: '연결된 아이디',
      width: '20%',
      render: (row) => (row.userId ? <span title={row.userId}>{row.userId}</span> : '-'),
    },
    {
      key: 'manage',
      title: '관리',
      width: 190,
      render: (row) => (
        <div className="flex flex_horizontal_center gap_6">
          <Button type="line" size="md" className="btn_row" onClick={() => openEdit(row)}>
            <Icon id="edit" width={16} height={16} fill="#5d5d5d" />
            수정
          </Button>
          <Button
            type="line"
            size="md"
            className="btn_row"
            onClick={() => {
              setDeleteError(null)
              setDeleteTarget(row)
            }}>
            <Icon id="delete" width={16} height={16} fill="#5d5d5d" />
            삭제
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="admin_resident_container flex_column gap_16">
      <TitleRight>
        {templateError && <span className="template_error">{templateError}</span>}
        <Button type="line" size="md" className="btn_excel" onClick={downloadTemplate}>
          <Icon id="download" width={18} height={18} fill="#5d5d5d" />
          양식 받기
        </Button>
        <Button type="line" size="md" className="btn_excel" onClick={() => setIsShowImport(true)}>
          <Icon id="excel" width={18} height={18} />
          엑셀 올리기
        </Button>
        <Button type="primary" size="md" className="btn_add_resident" onClick={openAdd}>
          <Icon id="add" width={20} height={20} fill="#ffffff" />
          명단 추가
        </Button>
      </TitleRight>

      <form
        className="box shadow filter_box flex flex_vertical_center gap_10"
        onSubmit={(e) => {
          e.preventDefault()
          search()
        }}>
        <Input
          id="keyword"
          type="search"
          size="md"
          placeholder="이름 / 동·호수 검색"
          value={keyword}
          onChange={({value}) => setKeyword(value || '')}
        />
        <Select size="md" options={JOINED_OPTIONS} value={joined} onChange={(item) => item && setJoined(item)} />
        <Button type="primary" size="md" onClick={search}>
          <Icon id="search" width={20} height={20} fill="#ffffff" />
          조회
        </Button>
        <input type="submit" className="submit_input" tabIndex={-1} />
        <div className="flex_grow" />
        {data && (
          <p className="summary">
            조회 결과 <b>{formatNumber(data.total || 0, 0)}명</b>
          </p>
        )}
      </form>

      <div className="box shadow table_box">
        <p className="sec">
          사전 등록 명단<small>이름·생년월일·동·호수가 명단과 같은 사람은 가입할 때 바로 승인됩니다</small>
        </p>
        <AdminTable
          size="lg"
          headers={headers}
          rows={data ? data.result : null}
          rowKey="residentId"
          emptyText="조건에 맞는 명단이 없습니다."
          error={loadError}
        />
        <Pagination page={page} total={data?.total} limit={LIMIT} onChange={(nextPage) => getResidents(nextPage)} />
      </div>

      <AdminModal
        isShow={!!form}
        title={isEdit ? '명단 수정' : '명단 추가'}
        width={480}
        error={formError || (isHouseholdLocked ? null : optionsError)}
        onConfirm={saveResident}
        onClose={closeForm}>
        {form && (
          <>
            <div className="flex gap_12">
              <div className="flex_grow width_0">
                <p className="mlbl">동</p>
                {isHouseholdLocked ? (
                  <Input id="residentDong" size="lg" disabled value={form.dong.name} onChange={() => {}} />
                ) : (
                  <Select
                    id="residentDong"
                    size="lg"
                    maxRow={6}
                    placeholder="동"
                    options={dongOptions}
                    value={form.dong}
                    onChange={(item) =>
                      // 동을 바꾸면 호수를 다시 고른다
                      item && setForm((state) => (state ? {...state, dong: item, ho: null} : state))
                    }
                  />
                )}
              </div>
              <div className="flex_grow width_0">
                <p className="mlbl">호수</p>
                {isHouseholdLocked ? (
                  <Input id="residentHo" size="lg" disabled value={form.ho.name} onChange={() => {}} />
                ) : (
                  <Select
                    id="residentHo"
                    size="lg"
                    maxRow={6}
                    placeholder="호수"
                    options={hoOptions}
                    value={form.ho}
                    onChange={(item) => item && setFormValue('ho', item)}
                  />
                )}
              </div>
            </div>
            <div className="flex gap_12">
              <div className="flex_grow width_0">
                <p className="mlbl">이름</p>
                <Input
                  id="residentName"
                  size="lg"
                  placeholder="이름을 입력하세요."
                  value={form.residentName}
                  onChange={({value}) => setFormValue('residentName', value || '')}
                />
              </div>
              <div className="flex_grow width_0">
                <p className="mlbl">생년월일</p>
                <Input
                  id="residentBirthDate"
                  size="lg"
                  placeholder="8자리 (예: 19850315)"
                  value={formatBirthDate(form.birthDate)}
                  onChange={({value}) =>
                    setFormValue('birthDate', String(value || '').replace(/\D/g, '').slice(0, 8))
                  }
                />
              </div>
            </div>
            <div>
              <p className="mlbl">전화번호</p>
              <Input
                id="residentMobileNumber"
                size="lg"
                type="phone"
                placeholder="휴대전화 번호"
                value={form.mobileNumber}
                onChange={({value}) => setFormValue('mobileNumber', value || '')}
              />
            </div>
            <div>
              <div className="flex flex_space_between">
                <p className="mlbl">동의일 (선택)</p>
                {form.consentDate && (
                  <a className="btn_clear" id="residentConsentClear" onClick={() => setFormValue('consentDate', null)}>
                    지우기
                  </a>
                )}
              </div>
              <Datepicker
                size="lg"
                type="day"
                format="yyyy.mm.dd"
                locale="ko"
                date={form.consentDate || undefined}
                onChange={(value) => setFormValue('consentDate', value)}
                style={{width: '100%'}}
              />
            </div>
            <p className="hint">
              · 가입할 때 입력한 이름·생년월일·동·호수가 명단과 같으면 바로 승인됩니다.
              {isHouseholdLocked && (
                <>
                  <br />· 이미 가입한 사람의 동·호수는 바꿀 수 없습니다.
                </>
              )}
            </p>
          </>
        )}
      </AdminModal>

      <ImportModal
        isShow={isShowImport}
        onClose={() => setIsShowImport(false)}
        onImported={() => getResidents(0)}
      />

      <AdminModal
        isShow={!!deleteTarget}
        title="명단 삭제"
        width={420}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={() => !isLoading && setDeleteTarget(null)}>
        {deleteTarget && (
          <p className="ask">
            <b>
              {deleteTarget.residentName} ({dongHo(deleteTarget)})
            </b>{' '}
            님을 사전 등록 명단에서 삭제할까요?
            <small>
              {deleteTarget.joined
                ? '이미 가입한 계정은 그대로 남습니다.'
                : '삭제하면 이 정보로 가입하는 사람은 관리사무소 확인을 거칩니다.'}
            </small>
          </p>
        )}
      </AdminModal>
    </div>
  )
}

export default AdminResidentView
