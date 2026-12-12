// Démarrage local / hébergement classique. Sur Vercel, c'est /api/index.js à la racine qui importe app.js.
import app from './app.js'
import { init } from './db.js'

const PORT = Number(process.env.PORT) || 4000
await init()
app.listen(PORT, () => console.log(`SmileCare API → http://localhost:${PORT}/api`))
