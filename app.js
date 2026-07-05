import express from "express"
import jwt from "jsonwebtoken"
import cookieParser from "cookie-parser"
import { JWT_SECRET } from "./config.js"
import { UserRepository } from "./user-repository.js"

export const app = express()

app.use(express.json())
app.use(cookieParser())

app.get("/", (req, res) => {
    res.send("hola mundo")
})

app.post("/login", async (req,res)=>{
    const{username, password}= req.body
    try {
        const user = await UserRepository.login({username, password})

        const token = jwt.sign(
            {id: user._id, username: user.username},
            JWT_SECRET,
            {expiresIn: "1h"}
        )

        res
            .cookie("access_token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 1000 * 60 * 60
            })
            .send(user)
    } catch (error) {
        res.status(400).send({error: error.message})
    }
})
app.post("/register",async(req,res)=>{
    const{username, password}= req.body
    try {
        const id=await UserRepository.create({username, password})

        res.send({id})
    } catch (error) {
        res.status(400).send({error: error.message})
    }
})
app.post("/logout", (req, res) => {
    res
        .clearCookie("access_token")
        .send({message: "logout successful"})
})

app.get("/protected", (req, res) => {
    const token = req.cookies.access_token

    if (!token) return res.status(403).send({error: "access not authorized"})

    try {
        const data = jwt.verify(token, JWT_SECRET)
        res.send({data})
    } catch (error) {
        res.status(401).send({error: "invalid token"})
    }
})
