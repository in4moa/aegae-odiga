// 컨테이너에 /etc/passwd 가 없어 os.userInfo() 가 실패하는 문제를 우회한다.
const os = require('os')
const original = os.userInfo
os.userInfo = function (...args) {
  try {
    return original.apply(os, args)
  } catch (e) {
    return {
      uid: typeof process.getuid === 'function' ? process.getuid() : -1,
      gid: typeof process.getgid === 'function' ? process.getgid() : -1,
      username: process.env.USER || 'builder',
      homedir: process.env.HOME || '/workspace',
      shell: '/bin/sh'
    }
  }
}
