import request from "supertest";
import { app } from "../../src/app";
import {AppDataSource} from "../../src/config/database.config";
import {bersihkanDatabase} from "../helpers/db";

describe("auth dengan cookie httpOnly", () => {

    beforeAll(async () => {
        await AppDataSource.initialize();
        await AppDataSource.runMigrations();
    });

    const akhiran = Date.now();
    const email = `cookie${akhiran}@mail.com`;
    const password = "Rahasia123";

    beforeEach(async () => {
        await bersihkanDatabase();

        const register = await request(app).post("/api/v1/register").send({
            nama: `Peserta Cookie ${akhiran}`,
            sekolah: "SMKN 5 Malang",
            email,
            password,
            konfirmasiPassword: password,
        });

        expect(register.status).toBe(201);
    });

    afterAll(async () => {
        await AppDataSource.destroy();
    });

    it("login mengirim cookie httpOnly dan refresh serta logout memakainya", async () => {
        const agent = request.agent(app);

        const login = await agent.post("/api/v1/login").send({ email, password });
        console.log(login.status, login.headers["set-cookie"]);
        expect(login.body).toHaveProperty("data.accessToken");
        expect(login.body).not.toHaveProperty("dataBersih");
        expect(login.status).toBe(200);
        expect(login.body.data).not.toHaveProperty("refreshToken");
        expect(String(login.headers["set-cookie"])).toMatch(/HttpOnly/i);
        expect(String(login.headers["set-cookie"])).toMatch(/SameSite=Strict/i);

        const refresh = await agent.post("/api/v1/refresh");
        console.log("lewat agent:", refresh.status);
        expect(refresh.status).toBe(200);

        const cookieAsli = login.headers["set-cookie"];
        const manual = await request(app).post("/api/v1/refresh").set("Cookie", cookieAsli);
        console.log("lewat header manual:", manual.status);

        await agent.post("/api/v1/logout");

        const lagi = await agent.post("/api/v1/refresh");
        expect(lagi.status).toBe(401);
    });
});