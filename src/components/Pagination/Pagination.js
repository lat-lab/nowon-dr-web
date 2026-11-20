import React from 'react'
import classNames from 'classnames'
import {map, range} from 'lodash-es'
import {Icon} from 'react-xg-ui'

import './Pagination.scss'

// 페이지 번호 (운영자 화면의 표 아래)
//  - page: 0 부터, total: 전체 건수, limit: 한 페이지 건수
function Pagination({page, total, limit, onChange, groupSize = 5}) {
  if (!total) return null

  const pageCount = Math.max(1, Math.ceil(total / limit))
  const groupStart = Math.floor(page / groupSize) * groupSize
  const pages = range(groupStart, Math.min(groupStart + groupSize, pageCount))
  const hasPrev = page > 0
  const hasNext = page < pageCount - 1

  const move = (nextPage) => {
    if (nextPage < 0 || nextPage > pageCount - 1 || nextPage === page) return
    onChange(nextPage)
  }

  return (
    <div className="pagination flex flex_horizontal_end flex_vertical_center">
      <a className={classNames('arrow flex center', {disabled: !hasPrev})} onClick={() => move(page - 1)}>
        <Icon id="arrowLeft" width={20} height={20} fill={hasPrev ? '#747474' : '#d1d1d1'} />
      </a>
      {map(pages, (pageNo) => (
        <a key={pageNo} className={classNames('page flex center', {on: pageNo === page})} onClick={() => move(pageNo)}>
          {pageNo + 1}
        </a>
      ))}
      <a className={classNames('arrow flex center', {disabled: !hasNext})} onClick={() => move(page + 1)}>
        <Icon id="arrowRight" width={20} height={20} fill={hasNext ? '#747474' : '#d1d1d1'} />
      </a>
    </div>
  )
}

export default Pagination
