import React from 'react'

import './TermsContent.scss'

// 확정본은 HTML, 그 밖에는 줄바꿈만 있는 글이다. 본문은 DB 변경 파일로만 넣는다 (화면에서 고치는 기능이 없다)
function TermsContent({content}) {
  const text = content || ''

  if (/^\s*</.test(text)) {
    return <div className="terms_text html" dangerouslySetInnerHTML={{__html: text}} />
  }
  return <div className="terms_text">{text}</div>
}

export default TermsContent
