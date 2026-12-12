import { init, wipeData, seedData } from './db.js'
await init()
await wipeData()
await seedData()
console.log('Base réinitialisée.')
