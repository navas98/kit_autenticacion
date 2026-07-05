import { test, describe, after } from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"
import request from "supertest"
import { app } from "../app.js"
import { User } from "../user-repository.js"

const createdUsernames = []

function uniqueUsername() {
    const username = `e2e_${crypto.randomUUID()}`
    createdUsernames.push(username)
    return username
}

describe("GET /", () => {
    test("responde con 200", async () => {
        const res = await request(app).get("/")
        assert.equal(res.status, 200)
    })
})

describe("POST /register", () => {
    test("registra un usuario nuevo y devuelve un id", async () => {
        const username = uniqueUsername()

        const res = await request(app)
            .post("/register")
            .send({username, password: "123456"})

        assert.equal(res.status, 200)
        assert.ok(res.body.id)
    })

    test("devuelve 400 si el username ya existe", async () => {
        const username = uniqueUsername()

        await request(app).post("/register").send({username, password: "123456"})
        const res = await request(app).post("/register").send({username, password: "123456"})

        assert.equal(res.status, 400)
        assert.ok(res.body.error)
    })
})

describe("POST /login", () => {
    test("hace login y devuelve la cookie access_token", async () => {
        const username = uniqueUsername()
        await request(app).post("/register").send({username, password: "123456"})

        const res = await request(app)
            .post("/login")
            .send({username, password: "123456"})

        assert.equal(res.status, 200)
        assert.equal(res.body.username, username)
        assert.ok(res.headers["set-cookie"]?.some(cookie => cookie.startsWith("access_token=")))
    })

    test("devuelve 400 con credenciales invalidas", async () => {
        const res = await request(app)
            .post("/login")
            .send({username: "no_existe_" + crypto.randomUUID(), password: "123456"})

        assert.equal(res.status, 400)
    })
})

describe("GET /protected", () => {
    test("devuelve 403 sin cookie", async () => {
        const res = await request(app).get("/protected")
        assert.equal(res.status, 403)
    })

    test("devuelve los datos del usuario si la cookie es valida", async () => {
        const username = uniqueUsername()
        await request(app).post("/register").send({username, password: "123456"})

        const agent = request.agent(app)
        await agent.post("/login").send({username, password: "123456"})

        const res = await agent.get("/protected")

        assert.equal(res.status, 200)
        assert.equal(res.body.data.username, username)
    })
})

describe("POST /logout", () => {
    test("limpia la cookie access_token", async () => {
        const res = await request(app).post("/logout")

        assert.equal(res.status, 200)
        assert.ok(res.headers["set-cookie"]?.some(cookie => cookie.startsWith("access_token=;")))
    })
})

after(() => {
    for (const username of createdUsernames) {
        User.remove({username})
    }
})
