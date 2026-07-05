import dbLocal from "db-local";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import { SALT_ROUND } from "./config.js";

const {Schema} = new dbLocal({path: "./db"})

export const User = Schema("User", {
    _id: {type: String, required: true},
    username: {type: String, required: true},
    password: {type: String, required: true},
})

export class UserRepository {
    static async create({username, password}) {
        // 1. Validacion de username y password
        if (typeof username !== "string") throw new Error("username must be a string")
        if (username.length < 3) throw new Error("username must be at least 3 characters")

        if (typeof password !== "string") throw new Error("password must be a string")
        if (password.length < 6) throw new Error("password must be at least 6 characters")

        // 2. Asegurarse que el username no existe
        const user = User.findOne({username})
        if (user) throw new Error("username already exists")

        const id = crypto.randomUUID()
        const hashedPassword = await bcrypt.hash(password, SALT_ROUND)

        User.create({
            _id: id,
            username,
            password: hashedPassword,
        }).save()

        return id
    }

    static async login({username, password}) {
        const user = User.findOne({username})
        if (!user) throw new Error("username does not exist")

        const isValid = await bcrypt.compare(password, user.password)
        if (!isValid) throw new Error("password is invalid")

        const {password: _, ...publicUser} = user
        return publicUser
    }
}