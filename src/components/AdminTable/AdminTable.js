import React from 'react'
import classNames from 'classnames'
import {map} from 'lodash-es'

import './AdminTable.scss'

// headers: [{key, title, align: 'left' | 'center' | 'right', width, render: (row, index) => 요소}]. render 가 없으면 row[key]
// maxHeight: 이 높이 안에서 표만 스크롤한다 (제목 줄은 고정)
function AdminTable({
  headers,
  rows,
  rowKey,
  onClickRow,
  selectedKey,
  emptyText = '내역이 없습니다.',
  size = 'md',
  className,
  maxHeight,
  error,
}) {
  const isEmpty = !rows || rows.length === 0

  return (
    <div
      className={classNames('admin_table', size, className, {scroll: !!maxHeight})}
      style={maxHeight ? {maxHeight} : null}>
      <table>
        <colgroup>
          {map(headers, (header) => (
            <col key={header.key} style={header.width ? {width: header.width} : null} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {map(headers, (header) => (
              <th key={header.key} className={header.align || 'center'}>
                {header.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {map(rows, (row, index) => {
            const key = rowKey ? row[rowKey] : index
            return (
              <tr
                key={key}
                className={classNames({clickable: !!onClickRow, on: selectedKey !== undefined && selectedKey === key})}
                onClick={onClickRow ? () => onClickRow(row) : undefined}>
                {map(headers, (header) => {
                  const value = header.render ? header.render(row, index) : row[header.key]
                  return (
                    <td key={header.key} className={header.align || 'center'}>
                      {value === null || value === undefined || value === '' ? '-' : value}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      {error ? (
        <div className={classNames('load_error flex center', {empty: isEmpty})}>{error}</div>
      ) : (
        isEmpty && <div className="empty flex center">{rows ? emptyText : ''}</div>
      )}
    </div>
  )
}

export default AdminTable
