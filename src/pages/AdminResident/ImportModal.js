import React from 'react'
import {formatNumber, formatDate, makePhoneNumber, getErrorInfo} from '../../helpers'
import {AdminModal, AdminTable, StatusBadge} from '../../components'

import {useDispatch} from 'react-redux'
import {adminActions} from '../../actions/admin.action'

const RESULT = {
  ADD: {kind: 'ing', name: '추가'},
  DUPLICATE: {kind: 'off', name: '이미 있음'},
  ERROR: {kind: 'wait', name: '오류'},
}

// 미리보기 표의 최대 높이 (제목 줄 + 8줄)
const ROWS_MAX_HEIGHT = 36 + 44 * 8

// 사전 등록 명단 엑셀 올리기: 파일을 고르면 저장하지 않고 줄마다 결과만 보여주고, "확인"을 누르면 추가할 줄만 저장한다
function ImportModal({isShow, onClose, onImported}) {
  const dispatch = useDispatch()
  const inputRef = React.useRef(null)

  const [file, setFile] = React.useState(null)
  const [preview, setPreview] = React.useState(null) // 서버 결과 {saved, fileError, total, addCount, duplicateCount, errorCount, rows}
  const [error, setError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    if (!isShow) return
    setFile(null)
    setPreview(null)
    setError(null)
  }, [isShow])

  const send = (target, save) => {
    setIsLoading(true)
    setError(null)
    return dispatch(adminActions.postResidentImport({file: target, save}))
      .unwrap()
      .then((response) => {
        setPreview(response.data)
        return response.data
      })
      .catch((e) => setError(getErrorInfo(e, '파일을 올리지 못했습니다. 잠시 후 다시 시도해주세요.').message))
      .finally(() => setIsLoading(false))
  }

  const chooseFile = (e) => {
    const chosen = e.target.files && e.target.files[0]
    // 같은 파일을 다시 골라도 onChange 가 오도록 비운다
    e.target.value = ''
    if (!chosen) return
    setFile(chosen)
    setPreview(null)
    send(chosen, false)
  }

  const isSaved = !!preview?.saved
  const confirm = () => {
    if (isLoading) return
    if (isSaved) {
      onClose()
      return
    }
    if (!file || !preview) {
      setError('엑셀 파일을 골라주세요.')
      return
    }
    if (preview.fileError || !preview.addCount) {
      setError('추가할 줄이 없습니다.')
      return
    }
    send(file, true).then((result) => result?.saved && onImported())
  }

  const headers = [
    {key: 'rowNo', title: '줄', width: 56},
    {key: 'dongHo', title: '동·호수', width: 124, render: (row) => (row.dong || row.ho ? `${row.dong}동 ${row.ho}호` : '-')},
    {key: 'residentName', title: '이름'},
    {key: 'birthDate', title: '생년월일', width: 110, render: (row) => formatDate(row.birthDate)},
    {key: 'mobileNumber', title: '전화번호', width: 140, render: (row) => makePhoneNumber(row.mobileNumber) || '-'},
    {key: 'consentDate', title: '동의일', render: (row) => (row.consentDate ? formatDate(row.consentDate) : '-')},
    {
      key: 'result',
      title: '결과',
      render: (row) => <StatusBadge kind={RESULT[row.result]?.kind}>{RESULT[row.result]?.name}</StatusBadge>,
    },
    {
      key: 'message',
      title: '사유',
      width: '30%',
      render: (row) => (row.message ? <span title={row.message}>{row.message}</span> : ''),
    },
  ]

  return (
    <AdminModal
      isShow={isShow}
      title="엑셀로 명단 올리기"
      width={1080}
      buttonList={isSaved ? ['confirm'] : ['confirm', 'cancel']}
      error={error}
      onConfirm={confirm}
      onClose={() => !isLoading && onClose()}>
      <div className="import_file flex flex_vertical_center gap_10">
        <input ref={inputRef} type="file" accept=".xlsx,.xls" className="file_input" onChange={chooseFile} />
        <a className="btn_file" onClick={() => !isLoading && !isSaved && inputRef.current?.click()}>
          파일 고르기
        </a>
        <span className="file_name">{file ? file.name : '고른 파일이 없습니다.'}</span>
      </div>

      {isLoading && <p className="hint">파일을 확인하고 있습니다...</p>}
      {preview?.fileError && <p className="import_error">{preview.fileError}</p>}

      {preview && !preview.fileError && (
        <>
          <p className="import_summary">
            {isSaved ? (
              <>
                <b>{formatNumber(preview.addCount, 0)}명</b>을 명단에 추가했습니다.
              </>
            ) : (
              <>
                전체 {formatNumber(preview.total, 0)}줄 중 추가 <b>{formatNumber(preview.addCount, 0)}</b> · 이미 있음{' '}
                {formatNumber(preview.duplicateCount, 0)} · 오류 {formatNumber(preview.errorCount, 0)}
              </>
            )}
          </p>
          <AdminTable headers={headers} rows={preview.rows} rowKey="rowNo" maxHeight={ROWS_MAX_HEIGHT} emptyText="적힌 줄이 없습니다." />
        </>
      )}

      <p className="hint">
        · "양식 받기"로 받은 엑셀에 동, 호, 이름, 생년월일, 전화번호, 동의일(선택)을 적어 올립니다.
        <br />· 확인을 누르면 "추가" 줄만 저장합니다. 이미 명단에 있는 사람과 오류 줄은 넣지 않습니다.
      </p>
    </AdminModal>
  )
}

export default ImportModal
