import express from "express"
import { asyncErrorWrapper, errorHandler } from "./errors.js"
import { handlerCreateChirp, handlerCreateUser, handlerDeleteChirp, handlerGetManyChirps, handlerGetOneChirp, handlerLogin, handlerMetrics, handlerPolkaWebhook, handlerReadiness, handlerRefreshToken, handlerReset, handlerRevokeRefreshToken, handlerUpdateUserSelf } from "./handlers.js"
import { middlewareLogResponses, middlewareMetricsInc } from "./middlewares.js"

const app = express()
const PORT = 8080

app.use(express.json())
app.use(middlewareLogResponses)


app.use("/app", middlewareMetricsInc, express.static("./src/app"))

app.get("/api/healthz", asyncErrorWrapper(handlerReadiness))

app.get("/admin/metrics", asyncErrorWrapper(handlerMetrics))
app.post("/admin/reset", asyncErrorWrapper(handlerReset))

app.post("/api/users", asyncErrorWrapper(handlerCreateUser))
app.put("/api/users", asyncErrorWrapper(handlerUpdateUserSelf))
app.post("/api/login", asyncErrorWrapper(handlerLogin))
app.post("/api/refresh", asyncErrorWrapper(handlerRefreshToken))
app.post("/api/revoke", asyncErrorWrapper(handlerRevokeRefreshToken))

app.post("/api/chirps", asyncErrorWrapper(handlerCreateChirp))
app.get("/api/chirps", asyncErrorWrapper(handlerGetManyChirps))
app.get("/api/chirps/:chirpID", asyncErrorWrapper(handlerGetOneChirp))
app.delete("/api/chirps/:chirpID", asyncErrorWrapper(handlerDeleteChirp))

app.post("/api/polka/webhooks", asyncErrorWrapper(handlerPolkaWebhook))

app.use(errorHandler)

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`)
})


