import fs from 'node:fs'
import assert from 'node:assert/strict'
const js=fs.readFileSync(new URL('public/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
new Function(js)
const a=new Function(js.split('function node')[0]+';return analyze')()
const check=t=>a('Contact Us – Example','',t)
assert(check('Online through OpenTable or by telephone').hits[1].active)
assert(check('Book your table on-line').hits[1].active)
assert(check('Call for large group reservations.').group)
assert(check('Please email us for parties of 12').group)
assert.equal(check('Order for Pickup. Phone orders only.').score,0)
assert.equal(check('Phone orders only.').score,40)
assert.equal(check('').score,0)
console.log('PASS evidence tests')
