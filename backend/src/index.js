const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const { PrismaClient } = require('@prisma/client');
const authRoutes = require('../src/routes/authRoutes')
const fileRoutes = require('../src/routes/fileRoutes')

// configration
dotenv.config();
const app = express()
const prisma  = new PrismaClient()

// middleware
app.use(express.json())
app.use(cors());

app.use("/api/auth", authRoutes)
app.use('/api/files', fileRoutes )
// basic routing

app.get("/", (req, res)=>{
  res.json("CloudVault Server is running...");

});

// listen

const Port = process.env.Port || 5000;
app.listen(Port,()=>{
  console.log(`server started on port ${Port}`)
})