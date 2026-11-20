import React from 'react'
import moment from 'moment'
import {Button, Input, Select, Icon} from 'react-xg-ui'
import {formatNumber, formatWon, getErrorInfo} from '../../helpers'
import {AdminTable, Pagination, StatusBadge, AdminModal} from '../../components'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminHousehold.scss'

// 한 페이지 건수
const LIMIT = 10

// 가입 여부 조회 조건
const JOINED_OPTIONS = [
  {name: '가입 여부: 전체', value: 'ALL'},
  {name: '가입 여부: 가입', value: 'JOINED'},
  {name: '가입 여부: 미가입', value: 'NOT_JOINED'},
]

const dongHo = (row) => `${row.dong}동 ${row.ho}호`

// 운영자 참여자(거주자) 관리 (REQ-14-01): 전체 세대주 리스트, 세대별 참여·적립 정보, 비밀번호 초기화
function AdminHouseholdView(props) {
  const dispatch = useDispatch()

  // 입력 중인 조회 조건과, "조회"를 눌러 적용된 조회 조건
  const [keyword, setKeyword] = React.useState('')
  const [joined, setJoined] = React.useState(JOINED_OPTIONS[0])
  const [applied, setApplied] = React.useState({keyword: '', joined: 'ALL'})

  const [data, setData] = React.useState(null)
  const [page, setPage] = React.useState(0)
  // 비밀번호 초기화 창: {household} → 성공하면 {household, tempPassword}
  const [modal, setModal] = React.useState(null)
  const [modalError, setModalError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [exportError, setExportError] = React.useState(null)

  const getHouseholds = (nextPage, condition = applied) =>
    dispatch(adminActions.getHouseholds({page: nextPage, limit: LIMIT, ...condition}))
      .unwrap()
      .then((response) => {
        setData(response.data)
        setPage(nextPage)
      })
      .catch(() => {})

  React.useEffect(() => {
    getHouseholds(0)
  }, [])

  // 조회: 입력한 조건을 적용하고 첫 페이지부터 다시 읽는다
  const search = () => {
    const condition = {keyword: keyword.trim(), joined: joined.value}
    setApplied(condition)
    getHouseholds(0, condition)
  }

  // Export: 지금 적용된 조회 조건의 전체 목록을 엑셀 파일로 내려받는다
  const exportExcel = () => {
    setExportError(null)
    dispatch(adminActions.getHouseholdsExport(applied))
      .unwrap()
      .then(({blob, disposition}) => {
        // 파일 이름은 서버가 준 것을 쓰고, 읽지 못하면 화면에서 만든다
        const matched = /filename\*=UTF-8''([^;]+)/i.exec(disposition || '')
        let fileName = `참여자_관리_${moment().format('YYYYMMDD')}.xlsx`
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
      })
      .catch(() => setExportError('파일을 내려받지 못했습니다. 잠시 후 다시 시도해주세요.'))
  }

  const openModal = (household) => {
    setModalError(null)
    setModal({household})
  }
  const closeModal = () => {
    if (isLoading) return
    setModal(null)
  }

  // 비밀번호 초기화: 성공하면 임시 비밀번호를 창에 보여준다 (다시 볼 수 없다)
  const resetPassword = () => {
    if (isLoading) return
    setIsLoading(true)
    setModalError(null)
    dispatch(adminActions.putResetPassword(modal.household.householdId))
      .unwrap()
      .then((response) => setModal({household: modal.household, tempPassword: response.data.tempPassword}))
      .catch((e) => setModalError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const headers = [
    {key: 'householdName', title: '세대주 이름'},
    {key: 'dongHo', title: '동·호수', render: dongHo},
    {
      key: 'joined',
      title: 'Community DR 가입 여부',
      width: '19%',
      render: (row) => <StatusBadge kind={row.joined ? 'ing' : 'off'}>{row.joined ? '가입' : '미가입'}</StatusBadge>,
    },
    {
      key: 'expectedCredit',
      title: '예상 적립 크레딧',
      render: (row) => (row.joined ? `${formatWon(row.expectedCredit || 0)}원` : '-'),
    },
    {
      key: 'totalCredit',
      title: '누적 적립 크레딧',
      render: (row) => (row.joined ? `${formatWon(row.totalCredit || 0)}원` : '-'),
    },
    {
      key: 'participationCount',
      title: '이벤트 참여 횟수',
      render: (row) => (row.joined ? `${formatNumber(row.participationCount || 0, 0)}회` : '-'),
    },
    {
      key: 'reset',
      title: '비밀번호 초기화',
      width: '17%',
      render: (row) => (
        <Button type="line" size="md" className="btn_row" disabled={!row.joined} onClick={() => openModal(row)}>
          <Icon id="replay" width={16} height={16} fill={row.joined ? '#5d5d5d' : '#b9b9b9'} />
          비밀번호 초기화
        </Button>
      ),
    },
  ]

  const household = modal?.household
  const tempPassword = modal?.tempPassword

  return (
    <div className="admin_household_container flex_column gap_16">
      <form
        className="box shadow filter_box flex flex_vertical_center gap_10"
        onSubmit={(e) => {
          // enter
          e.preventDefault()
          search()
        }}>
        <Input
          id="keyword"
          type="search"
          size="md"
          placeholder="세대주 이름 / 동·호수 검색"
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
        {exportError && <span className="export_error">{exportError}</span>}
        {data && (
          <p className="summary">
            전체 {formatNumber(data.totalCount, 0)}세대 | 가입{' '}
            <b>
              {formatNumber(data.joinedCount, 0)}세대 ({formatNumber(data.joinRate, 1)}%)
            </b>
          </p>
        )}
        <Button type="line" size="md" onClick={exportExcel}>
          <Icon id="excel" width={20} height={20} />
          Export
        </Button>
      </form>

      <div className="box shadow table_box">
        <AdminTable
          size="lg"
          headers={headers}
          rows={data ? data.result : null}
          rowKey="householdId"
          emptyText="조건에 맞는 세대가 없습니다."
        />
        <Pagination page={page} total={data?.total} limit={LIMIT} onChange={(nextPage) => getHouseholds(nextPage)} />
      </div>

      {/* 비밀번호 초기화 확인 창 → 임시 비밀번호 안내 */}
      <AdminModal
        isShow={!!household}
        title="비밀번호 초기화"
        width={420}
        error={modalError}
        buttonList={tempPassword ? ['confirm'] : ['confirm', 'cancel']}
        onConfirm={tempPassword ? () => setModal(null) : resetPassword}
        onClose={closeModal}>
        {household &&
          (tempPassword ? (
            <>
              <p className="ask">
                <b>
                  {household.householdName} ({dongHo(household)})
                </b>{' '}
                세대의 비밀번호를 초기화했습니다.
              </p>
              <p className="temp_password" id="temp_password">
                {tempPassword}
              </p>
              <p className="hint">
                임시 비밀번호는 지금 한 번만 보입니다. 세대주에게 전달하고, 로그인한 뒤 비밀번호를 바꾸도록 안내해 주세요.
              </p>
            </>
          ) : (
            <p className="ask">
              <b>
                {household.householdName} ({dongHo(household)})
              </b>{' '}
              세대의 비밀번호를 초기화할까요?
            </p>
          ))}
      </AdminModal>
    </div>
  )
}

export default AdminHouseholdView
