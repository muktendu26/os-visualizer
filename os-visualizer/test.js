const simulate=require('./algorithms')
const assert=require('node:assert/strict')
function test(group,fields,expected){
 expected.forEach((value,i)=>assert.equal(simulate(group,i,fields).value,value))
}
test(0,['4 2','2','2 1'],[2,1,2,1])
test(1,['7 0 1 2 0 3 0 4 2 3 0 3 2','3'],[10,9,7])
test(2,['100 500 200 300 600','212 417 112 426'],[1,0,1])
test(3,['98 183 37 122 14 124 65 67','53'],[640,236,331])
test(4,['1 0','2 2','1'],['Safe'])
test(4,['1 1','3 3','1'],['Unsafe'])
console.log('All checks passed')
