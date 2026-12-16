// Point d'entrée Vercel : toutes les requêtes /api/* arrivent ici (voir vercel.json).
// Le code du serveur est dans api/_lib (le préfixe _ dit à Vercel de ne pas en faire des routes).
import app from './_lib/app.js'

export default app
