import express from "express"
import dotenv from "dotenv"
dotenv.config()
import "./config/database.js"

const app = express()
app.use(express.json())

const port=process.env.PORT

app.get("/health", (req,res) =>{
    res.status(200).json({
        "msg" : "APIs are running"
    })
})
app.listen(port, ()=>{

console.log("server is running");
})

