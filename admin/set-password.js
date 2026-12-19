// Usage: node set-password.js            -> asks you to type a new password
//        node set-password.js --random   -> writes a random one to ./NEW-PASSWORD.txt
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const readline = require('node:readline')
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data')
fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o750 })

function save(pw) {
  if (pw.length < 10) { console.error('Use at least 10 characters.'); process.exit(1) }
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex')
  fs.writeFileSync(path.join(DATA_DIR, 'password.hash'), salt + ':' + hash, { mode: 0o600 })
  console.log('Password saved.')
}

if (process.argv.includes('--random')) {
  const pw = crypto.randomBytes(12).toString('base64url')
  const out = path.join(__dirname, 'NEW-PASSWORD.txt')
  fs.writeFileSync(out, pw + '\n', { mode: 0o600 })
  save(pw)
  console.log('Random password written to ' + out + ' (read it, then delete the file).')
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  rl.question('New admin password (min 10 chars): ', (pw) => { rl.close(); save(pw) })
}
