import jwt from "jsonwebtoken";
import { read, compare, create, update } from "../config/database.js";
import { JWT_SECRET } from "../config/jwt.js";
import { encontrarUsuario } from "../models/AuthModel.js";

//Login
const loginController = async (req, res) => {
  try {
    const { email, senha } = req.body;

    // Verificação se email e senha estão preenchidos
    if (!email || !senha) return res.status(401).json({ mensagem: "Email ou senha não preenchido" });

    // Puxando info dos usuarios
    const usuario = await encontrarUsuario(email);
    if (!usuario) return res.status(401).json({ mensagem: "Usuario não encontrado no login" });

    // Verificando senha correta/incorreta
    const senhaCorreta = await compare(senha, usuario.senha)

    if (!senhaCorreta) return res.status(401).json({ mensagem: "Senha incorreta" });

    // Token usuario
    const expiresIn = 60 * 60;
    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
        telefone: usuario.telefone,
        cargo: usuario.cargo
      },
      JWT_SECRET,
      { expiresIn }
    )

    // info cookies
    const baseCookieOptions = {
      secure: false, // true em produção HTTPS
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 1000, // ms
    };

    res.cookie("token", token, {
      ...baseCookieOptions,
      httpOnly: true,
    });

    res.cookie("expiresAt", Date.now() + expiresIn * 1000, {
      ...baseCookieOptions,
      httpOnly: false,
    });

    // Resposta final do servidor no login
    return res.status(200).json({ mensagem: "Login realizado!" })
  } catch (error) {
    console.error("Erro ao Fazer login: ", error);
    res.status(500).json({ error: "Erro ao fazer login." });
  }
};

const logoutController = async (req, res) => {
  try {
    res.clearCookie("token");

    return res.status(200).json({ mensagem: "Logout realizado com sucesso" });
  } catch (error) {
    console.error("Erro ao realizar logout: ", error);
    res.status(500).json({ error: "Erro ao fazer logout." });
  }
};


export {
  loginController,
  logoutController,
};