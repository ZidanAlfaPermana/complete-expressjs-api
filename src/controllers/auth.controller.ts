import { asyncHandler } from "../utils/asyncHandler";
import {response} from "../utils";
import {AppError, UnauthorizedError} from "../utils/AppError";
import {LoginDto, RegisterDto} from "../dto/auth.dto";
import {ambilDto} from "../middlewares/validasi.middleware";
import {dibuat} from "../utils/response";
import {AuthService} from "../services/auth.service";
import {PesertaRepository, RefreshTokenRepository} from "../repositories";
import { NAMA_COOKIE_REFRESH, hapusCookieRefresh, setCookieRefresh } from "../utils/cookie";

const authService = new AuthService(
    new PesertaRepository(),
    new RefreshTokenRepository()
);

export const register = asyncHandler(async (req, res) => {
    const data = ambilDto<RegisterDto>(req);
    const hasil = await authService.register(data);
    dibuat(res, hasil, "Registrasi berhasil");
});

export const login = asyncHandler(async (req, res) => {
    const { accessToken, refreshToken, peserta } = await authService.login(ambilDto<LoginDto>(req, "body"));

    setCookieRefresh(res, refreshToken);
    response.sukses(res, { accessToken, peserta }, "Login berhasil");
});

export const logout = asyncHandler(async (req, res) => {
    const token: unknown = req.cookies?.[NAMA_COOKIE_REFRESH];
    if (typeof token === "string" && token !== "") {
        await authService.logout(token);
    }

    hapusCookieRefresh(res);
    res.status(204).send();
})

export const refresh = asyncHandler(async (req, res) => {
    const token: unknown = req.cookies?.[NAMA_COOKIE_REFRESH];
    if (typeof token !== "string" || token === "") {
        throw new UnauthorizedError("Sesi tidak ditemukan, silakan login");
    }

    const hasil = await authService.refresh(token);
    response.sukses(res, hasil, "Token diperbarui");
})