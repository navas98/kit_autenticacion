import { test, describe, after } from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"
import { UserRepository, User } from "../user-repository.js"

const createdUsernames = []

function uniqueUsername() {
    const username = `test_${crypto.randomUUID()}`
    createdUsernames.push(username)
    return username
}

describe("UserRepository.create", () => {
    test("lanza error si username no es un string", async () => {
        await assert.rejects(
            () => UserRepository.create({username: 123, password: "123456"}),
            /username must be a string/
        )
    })

    test("lanza error si username tiene menos de 3 caracteres", async () => {
        await assert.rejects(
            () => UserRepository.create({username: "ab", password: "123456"}),
            /username must be at least 3 characters/
        )
    })

    test("lanza error si password tiene menos de 6 caracteres", async () => {
        await assert.rejects(
            () => UserRepository.create({username: uniqueUsername(), password: "123"}),
            /password must be at least 6 characters/
        )
    })

    test("crea el usuario y devuelve un id", async () => {
        const username = uniqueUsername()
        const id = await UserRepository.create({username, password: "123456"})

        assert.ok(id)
        assert.equal(typeof id, "string")
    })

    test("el password se guarda hasheado, no en texto plano", async () => {
        const username = uniqueUsername()
        await UserRepository.create({username, password: "123456"})

        const user = User.findOne({username})
        assert.notEqual(user.password, "123456")
    })

    test("lanza error si el username ya existe", async () => {
        const username = uniqueUsername()
        await UserRepository.create({username, password: "123456"})

        await assert.rejects(
            () => UserRepository.create({username, password: "123456"}),
            /username already exists/
        )
    })
})

describe("UserRepository.login", () => {
    test("lanza error si el usuario no existe", async () => {
        await assert.rejects(
            () => UserRepository.login({username: "no_existe_" + crypto.randomUUID(), password: "123456"}),
            /username does not exist/
        )
    })

    test("lanza error si el password es incorrecto", async () => {
        const username = uniqueUsername()
        await UserRepository.create({username, password: "123456"})

        await assert.rejects(
            () => UserRepository.login({username, password: "incorrecto"}),
            /password is invalid/
        )
    })

    test("devuelve el usuario sin el password si las credenciales son correctas", async () => {
        const username = uniqueUsername()
        await UserRepository.create({username, password: "123456"})

        const user = await UserRepository.login({username, password: "123456"})

        assert.equal(user.username, username)
        assert.equal(user.password, undefined)
    })
})

after(() => {
    for (const username of createdUsernames) {
        User.remove({username})
    }
})
