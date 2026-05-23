import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

import cors from "cors";
import cookieParser from "cookie-parser";

import authRotas from "./routes/authRotas.js";
// import chatRotas from "./routes/chatRotas.js";

import authSocket from "./socket/authSocket.js";
// import chatSocket from "./socket/chatSocket.js";

const app = express();
const port = 8080;
const httpServer = createServer(app);

app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

io.use(authSocket);

io.on("connection",(socket)=>{
  console.log("Usuário conectado: ", socket.usuario.nome);
})

app.use("/auth", authRotas);

app.options("/", (req, res) => {
  res.setHeader("Allow", "GET, OPTIONS");
  res.status(204).send();
});

httpServer.listen(port, () => {
  console.log(`Server running in http://localhost:${port}`)
})