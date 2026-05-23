import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt.js";

export default function authSocket(socket, next) {
  try {
    // COOKIES
    const cookies = socket.handshake.headers.cookie;
    if (!cookies) return next(new Error("Sem cookies"));

    // TOKEN
    const token = cookies.split("; ").find(cookie => cookie.startsWith("token="))?.split("=")[1]
    if (!token) return next(new Error("Token não encontrado"));

    // INFO USUARIO
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.usuario = decoded;

    next();

  } catch (error) {
    console.error(error);
    next(new Error("Token inválido"));
  }
}

