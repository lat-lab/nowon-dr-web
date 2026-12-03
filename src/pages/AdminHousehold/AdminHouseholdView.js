import React from 'react'
import moment from 'moment'
import classNames from 'classnames'
import {Button, Input, Select, Icon} from 'react-xg-ui'
import {formatNumber, formatWon, formatDate, formatTime, makePhoneNumber, getErrorInfo, downloadBlob, LOAD_ERROR_MESSAGE} from '../../helpers'
import {AdminTable, Pagination, StatusBadge, AdminModal} from '../../components'
import {TitleRight} from '../Admin'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

import './AdminHousehold.scss'

const LIMIT = 10
const REJECT_REASON_MAX = 200

const STATUS_PENDING = 'PENDING'
const STATUS_APPROVED = 'APPROVED'
const STATUS_REJECTED = 'REJECTED'
const STATUS_OPTIONS = [
  {name: '상태: 전체', value: 'ALL'},
  {name: '상태: 확인 중', value: STATUS_PENDING},
  {name: '상태: 승인', value: STATUS_APPROVED},
  {name: '상태: 반려', value: STATUS_REJECTED},
]
const STATUS_KIND = {[STATUS_PENDING]: 'wait', [STATUS_APPROVED]: 'ing', [STATUS_REJECTED]: 'off'}
const LOGIN_TYPE_KAKAO = 'KAKAO'

const dongHo = (row) => (row.dong ? `${row.dong}동 ${row.ho}호` : '-')
const dateTime = (value) => (value ? `${formatDate(value)} ${formatTime(value)}` : '-')
const userLabel = (user) => `${user.userName} (${dongHo(user)})`

// 운영자 참여자(가입자) 관리 (REQ-14-01): 가입 승인·반려, 세대별 참여·적립 정보, 비밀번호 초기화
//  - 한 줄이 계정 하나다. 한 세대에 계정이 여러 개일 수 있다 (크레딧·참여 횟수는 세대 기준)
function AdminHouseholdView(props) {
  const dispatch = useDispatch()

  // 입력 중인 조회 조건과, "조회"를 눌러 적용된 조회 조건
  const [keyword, setKeyword] = React.useState('')
  const [status, setStatus] = React.useState(STATUS_OPTIONS[0])
  const [applied, setApplied] = React.useState({keyword: '', status: 'ALL'})

  const [data, setData] = React.useState(null)
  const [page, setPage] = React.useState(0)
  // 확인 창: {type: 'approve' | 'reject' | 'delete' | 'reset', user}. 초기화에 성공하면 tempPassword 가 더해진다
  const [modal, setModal] = React.useState(null)
  const [rejectReason, setRejectReason] = React.useState('')
  const [modalError, setModalError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [exportError, setExportError] = React.useState(null)
  const [loadError, setLoadError] = React.useState(null)

  const getHouseholds = (nextPage, condition = applied) =>
    dispatch(adminActions.getHouseholds({page: nextPage, limit: LIMIT, ...condition}))
      .unwrap()
      .then((response) => {
        const result = response.data
        // 승인·반려로 마지막 페이지의 줄이 모두 빠졌으면 앞 페이지를 읽는다
        if (nextPage > 0 && (!result.result || result.result.length === 0)) {
          return getHouseholds(nextPage - 1, condition)
        }
        setData(result)
        setPage(nextPage)
        setLoadError(null)
      })
      .catch(() => setLoadError(LOAD_ERROR_MESSAGE))

  React.useEffect(() => {
    getHouseholds(0)
  }, [])

  const search = () => {
    const condition = {keyword: keyword.trim(), status: status.value}
    setApplied(condition)
    getHouseholds(0, condition)
  }

  // 확인 대기 건수가 건물 전체 기준이므로 검색어는 비운다
  const showPending = () => {
    const condition = {keyword: '', status: STATUS_PENDING}
    setKeyword('')
    setStatus(STATUS_OPTIONS[1])
    setApplied(condition)
    getHouseholds(0, condition)
  }

  const exportExcel = () => {
    setExportError(null)
    dispatch(adminActions.getHouseholdsExport(applied))
      .unwrap()
      .then(({blob, disposition}) => downloadBlob(blob, disposition, `참여자_관리_${moment().format('YYYYMMDD')}.xlsx`))
      .catch(() => setExportError('파일을 내려받지 못했습니다. 잠시 후 다시 시도해주세요.'))
  }

  const openModal = (type, user) => {
    setModalError(null)
    setRejectReason('')
    setModal({type, user})
  }
  const closeModal = () => {
    if (isLoading) return
    setModal(null)
  }

  const submit = (action) => {
    if (isLoading) return
    setIsLoading(true)
    setModalError(null)
    dispatch(action)
      .unwrap()
      .then(() => {
        setModal(null)
        getHouseholds(page)
      })
      .catch((e) => setModalError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  const approve = () => submit(adminActions.putHouseholdApprove(modal.user.userUuid))

  const reject = () => {
    const reason = rejectReason.trim()
    if (!reason) {
      setModalError('반려 사유를 입력해주세요.')
      return
    }
    if (reason.length > REJECT_REASON_MAX) {
      setModalError(`반려 사유는 ${REJECT_REASON_MAX}자까지 입력할 수 있습니다.`)
      return
    }
    submit(adminActions.putHouseholdReject({userUuid: modal.user.userUuid, rejectReason: reason}))
  }

  const deleteHousehold = () => submit(adminActions.deleteHousehold(modal.user.userUuid))

  const resetPassword = () => {
    if (isLoading) return
    setIsLoading(true)
    setModalError(null)
    dispatch(adminActions.putResetPassword(modal.user.userUuid))
      .unwrap()
      .then((response) => setModal({type: 'reset', user: modal.user, tempPassword: response.data.tempPassword}))
      .catch((e) => setModalError(getErrorInfo(e).message))
      .finally(() => setIsLoading(false))
  }

  // 승인되지 않은 계정은 크레딧·참여 횟수 값이 없다
  const hasValue = (value) => value !== null && value !== undefined

  const headers = [
    {key: 'dongHo', title: '동·호수', width: 104, render: dongHo},
    {key: 'userName', title: '이름', width: 84},
    {key: 'birthDate', title: '생년월일', width: 100, render: (row) => formatDate(row.birthDate)},
    {key: 'mobileNumber', title: '전화번호', width: 124, render: (row) => makePhoneNumber(row.mobileNumber)},
    {
      key: 'userId',
      title: '아이디',
      align: 'left',
      render: (row) => (row.userId ? <span title={row.userId}>{row.userId}</span> : '-'),
    },
    {key: 'loginTypeName', title: '가입 방법', width: 84, render: (row) => row.loginTypeName || row.loginTypeCode},
    {key: 'joinRouteName', title: '가입 경로', width: 116, render: (row) => row.joinRouteName || row.joinRouteCode},
    {
      key: 'status',
      title: '상태',
      width: 84,
      render: (row) => (
        <StatusBadge kind={STATUS_KIND[row.statusCode] || 'off'}>{row.statusName || row.statusCode}</StatusBadge>
      ),
    },
    // 승인·반려는 자주 쓰므로 상태 바로 옆에 둔다 (표를 옆으로 넘기지 않아도 보이게)
    {
      key: 'approval',
      title: '가입 확인',
      width: 136,
      render: (row) => {
        if (row.statusCode === STATUS_PENDING) {
          return (
            <div className="flex flex_horizontal_center gap_6">
              <Button type="primary" size="md" className="btn_row" onClick={() => openModal('approve', row)}>
                승인
              </Button>
              <Button type="line" size="md" className="btn_row" onClick={() => openModal('reject', row)}>
                반려
              </Button>
            </div>
          )
        }
        if (row.statusCode === STATUS_REJECTED) {
          return (
            <Button type="line" size="md" className="btn_row" onClick={() => openModal('delete', row)}>
              <Icon id="delete" width={16} height={16} fill="#5d5d5d" />
              삭제
            </Button>
          )
        }
        return '-'
      },
    },
    {key: 'joinDateTime', title: '가입 일시', width: 136, render: (row) => dateTime(row.joinDateTime)},
    {
      key: 'processed',
      title: '승인 일시 / 반려 사유',
      width: 156,
      render: (row) => {
        if (row.statusCode === STATUS_APPROVED) return dateTime(row.approvedDateTime)
        if (row.statusCode === STATUS_REJECTED) {
          return row.rejectReason ? <span title={row.rejectReason}>{row.rejectReason}</span> : '-'
        }
        return '-'
      },
    },
    {
      key: 'expectedCredit',
      title: '예상 적립 크레딧',
      width: 112,
      render: (row) => (hasValue(row.expectedCredit) ? `${formatWon(row.expectedCredit)}원` : '-'),
    },
    {
      key: 'totalCredit',
      title: '누적 적립 크레딧',
      width: 112,
      render: (row) => (hasValue(row.totalCredit) ? `${formatWon(row.totalCredit)}원` : '-'),
    },
    {
      key: 'participationCount',
      title: '이벤트 참여 횟수',
      width: 112,
      render: (row) => (hasValue(row.participationCount) ? `${formatNumber(row.participationCount, 0)}회` : '-'),
    },
    {
      key: 'reset',
      title: '비밀번호 초기화',
      width: 112,
      // 카카오로 가입한 계정은 비밀번호가 없어 초기화할 수 없다. 버튼은 같은 자리에 두되 눌리지 않게 한다
      render: (row) => {
        const isKakao = row.loginTypeCode === LOGIN_TYPE_KAKAO
        return (
          <Button
            type="line"
            size="md"
            className="btn_row"
            disabled={isKakao}
            onClick={() => !isKakao && openModal('reset', row)}>
            <Icon id="replay" width={16} height={16} fill={isKakao ? '#b9b9b9' : '#5d5d5d'} />
            초기화
          </Button>
        )
      },
    },
  ]

  const approveUser = modal?.type === 'approve' ? modal.user : null
  const rejectUser = modal?.type === 'reject' ? modal.user : null
  const deleteUser = modal?.type === 'delete' ? modal.user : null
  const resetUser = modal?.type === 'reset' ? modal.user : null
  const tempPassword = modal?.tempPassword
  const pendingCount = data?.pendingCount || 0

  return (
    <div className="admin_household_container flex_column gap_16">
      <TitleRight>
        {data && (
          <a
            id="pending_count"
            className={classNames('pending_count', {on: pendingCount > 0})}
            onClick={pendingCount > 0 ? showPending : undefined}>
            확인 대기 <b>{formatNumber(pendingCount, 0)}</b>건
          </a>
        )}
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
        <Select size="md" options={STATUS_OPTIONS} value={status} onChange={(item) => item && setStatus(item)} />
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
          className="household_table"
          headers={headers}
          rows={data ? data.result : null}
          rowKey="userUuid"
          emptyText="조건에 맞는 가입자가 없습니다."
          error={loadError}
        />
        <Pagination page={page} total={data?.total} limit={LIMIT} onChange={(nextPage) => getHouseholds(nextPage)} />
      </div>

      <AdminModal
        isShow={!!approveUser}
        title="가입 승인"
        width={420}
        error={modalError}
        onConfirm={approve}
        onClose={closeModal}>
        {approveUser && (
          <>
            <div className="note">
              <div className="kv">
                <span>가입자</span>
                <b>{userLabel(approveUser)}</b>
              </div>
              <div className="kv">
                <span>생년월일</span>
                <b>{formatDate(approveUser.birthDate)}</b>
              </div>
            </div>
            <p className="ask">
              이 가입을 승인할까요?
              <small>세대 주민등록등본의 이름·생년월일과 같은지 확인해주세요. 승인하면 바로 서비스를 이용할 수 있습니다.</small>
            </p>
          </>
        )}
      </AdminModal>

      <AdminModal
        isShow={!!rejectUser}
        title="가입 반려"
        error={modalError}
        onConfirm={reject}
        onClose={closeModal}>
        {rejectUser && (
          <>
            <div className="note">
              <div className="kv">
                <span>가입자</span>
                <b>{userLabel(rejectUser)}</b>
              </div>
              <div className="kv">
                <span>생년월일</span>
                <b>{formatDate(rejectUser.birthDate)}</b>
              </div>
              <div className="kv">
                <span>전화번호</span>
                <b>{makePhoneNumber(rejectUser.mobileNumber) || '-'}</b>
              </div>
              <div className="kv">
                <span>아이디</span>
                <b>{rejectUser.userId || '-'}</b>
              </div>
            </div>
            <Input
              id="rejectReason"
              size="lg"
              label="반려 사유"
              placeholder="반려 사유를 입력하세요."
              value={rejectReason}
              onChange={({value}) => setRejectReason(value || '')}
            />
            <p className="hint">
              반려 사유는 가입자의 화면에 그대로 보입니다. ({REJECT_REASON_MAX}자 이내)
            </p>
          </>
        )}
      </AdminModal>

      <AdminModal
        isShow={!!deleteUser}
        title="가입 신청 삭제"
        width={420}
        error={modalError}
        onConfirm={deleteHousehold}
        onClose={closeModal}>
        {deleteUser && (
          <p className="ask">
            <b>{userLabel(deleteUser)}</b> 님의 가입 신청을 삭제할까요?
            <small>삭제하면 같은 아이디로 다시 가입 신청할 수 있습니다.</small>
          </p>
        )}
      </AdminModal>

      <AdminModal
        isShow={!!resetUser}
        title="비밀번호 초기화"
        width={420}
        error={modalError}
        buttonList={tempPassword ? ['confirm'] : ['confirm', 'cancel']}
        onConfirm={tempPassword ? () => setModal(null) : resetPassword}
        onClose={closeModal}>
        {resetUser &&
          (tempPassword ? (
            <>
              <p className="ask">
                <b>{userLabel(resetUser)}</b> 님의 비밀번호를 초기화했습니다.
              </p>
              <p className="temp_password" id="temp_password">
                {tempPassword}
              </p>
              <p className="hint">
                임시 비밀번호는 지금 한 번만 보입니다. 가입자에게 전달하고, 로그인한 뒤 비밀번호를 바꾸도록 안내해 주세요.
              </p>
            </>
          ) : (
            <p className="ask">
              <b>{userLabel(resetUser)}</b> 님의 비밀번호를 초기화할까요?
            </p>
          ))}
      </AdminModal>
    </div>
  )
}

export default AdminHouseholdView
