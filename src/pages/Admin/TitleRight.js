import ReactDOM from 'react-dom'
import {useOutletContext} from 'react-router-dom'

// 운영자 화면 제목 줄의 오른쪽 자리에 내용을 넣는다 (크레딧 관리의 안내 문구, 이벤트 관리의 수동 발령 버튼)
function TitleRight({children}) {
  const {titleRightEl} = useOutletContext()
  if (!titleRightEl) return null
  return ReactDOM.createPortal(children, titleRightEl)
}

export default TitleRight
