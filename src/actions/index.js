import {combineReducers} from '@reduxjs/toolkit'

// actions 폴더의 *.action.js 를 자동으로 합친다. state 키는 파일 이름(예: state['auth.action'])
const req = require.context('.', true, /^(?!.\/index).*.js$/)
const modules = {}

req.keys().forEach((key) => {
  const regex = /.\/(.*?).js$/
  const moduleName = regex.test(key) && key.match(regex)[1]
  modules[moduleName] = req(key).default
})

export default combineReducers(modules)
