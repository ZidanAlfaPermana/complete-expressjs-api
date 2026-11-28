import { Router } from "express";
import { AuthController } from "../controllers";
import { validasi } from "../middlewares/validasi.middleware";
import {loginLimiter} from "../middlewares/rateLimit.middleware";
import {LoginDto/*, RefreshTokenDto*/, RegisterDto} from "../dto/auth.dto";

const router = Router();
/**
 * @openapi
 * /register:
 *   post:
 *     tags: [Auth]
 *     summary: Registrasi peserta baru
 *     description: |
 *       Membuat akun dengan role `peserta`.
 *       - Email dinormalkan (spasi tepi dibuang, huruf kecil), sehingga
 *         `Budi@Mail.com` dan `budi@mail.com` dianggap email yang sama.
 *       - Properti di luar yang tercantum ditolak (422).
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       '201':
 *         description: Registrasi berhasil
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PesertaResponse'
 *       '409':
 *         $ref: '#/components/responses/Conflict'
 *       '422':
 *         $ref: '#/components/responses/ValidationError'
 *       '400':
 *         $ref: '#/components/responses/InvalidJson'
 *
 * /login:
 *   post:
 *     tags: [Auth]
 *     summary: Login dengan akun yang tersedia
 *     security: []
 *     description: |
 *       Pesan error SAMA untuk email yang tidak terdaftar maupun password yang salah
 *       (supaya penyerang tidak bisa menebak email mana yang valid).
 *       Dibatasi 10 percobaan per 15 menit per IP.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       '200':
 *         description: Login berhasil
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *         headers:
 *           X-Request-Id:
 *             $ref: '#/components/headers/XRequestId'
 *           Set-Cookie:
 *             description: Cookie refreshToken (HttpOnly, SameSite=Strict, Path=/api/v1, 7 hari)
 *             schema:
 *               type: string
 *               example: refreshToken=eyJ...; Path=/api/v1; HttpOnly; SameSite=Strict
 *       '422':
 *         $ref: '#/components/responses/ValidationError'
 *       '429':
 *          $ref: '#/components/responses/TooManyRequests'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '400':
 *         $ref: '#/components/responses/InvalidJson'
 *
 * /refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Tukar cookie refresh token dengan access token baru
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       '200':
 *         description: Token baru berhasil dibuat
 *         headers:
 *           X-Request-Id:
 *             $ref: '#/components/headers/XRequestId'
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RefreshResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 * /logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout, cabut refresh token, dan hapus cookie
 *     description: |
 *       Tidak membutuhkan login. Jika cookie refreshToken ada, token dicabut di server.
 *       Cookie selalu dihapus dan respons selalu 204 (idempoten).
 *     security: []
 *     responses:
 *       '204':
 *         description: Logout berhasil dan cookie refreshToken dihapus
 */

// src/routes/auth.routes.ts
router.post("/register", validasi(RegisterDto), AuthController.register);
router.post("/login", loginLimiter, validasi(LoginDto), AuthController.login);
router.post("/refresh", AuthController.refresh);
router.post("/logout", AuthController.logout);

export default router;