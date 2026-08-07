import bcrypt from "bcryptjs";
import { dataStore } from "../services/dataStore.js";
import { signToken } from "../services/tokenService.js";
import { loginSchema, registerSchema } from "../validators/authValidators.js";

export async function register(req, res, next) {
  try {
    const payload = registerSchema.parse(req.body);

    const existing = dataStore.getUserByEmail(payload.email);
    if (existing) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);

    const user = dataStore.createUser({
      name: payload.name,
      email: payload.email,
      passwordHash,
    });

    const token = signToken({ userId: user.id, email: user.email, name: user.name });

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const payload = loginSchema.parse(req.body);

    const user = dataStore.getUserByEmail(payload.email);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken({ userId: user.id, email: user.email, name: user.name });

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
}
