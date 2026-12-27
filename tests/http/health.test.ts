import request from "supertest";
import { app } from "../../src/app";
import { AppDataSource } from "../../src/config/database.config";

describe("health check", () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("GET /api/v1/health menjawab 200 tanpa login dan tanpa menyentuh database", async () => {
        const query = jest.spyOn(AppDataSource, "query");

        const res = await request(app).get("/api/v1/health");

        expect(res.status).toBe(200);
        expect(res.body.status).toBe("ok");
        expect(query).not.toHaveBeenCalled();
    });

    it("GET /api/v1/health/ready menjawab 200 saat database hidup", async () => {
        jest.spyOn(AppDataSource, "query").mockResolvedValueOnce([{ "?column?": 1 }]);

        const res = await request(app).get("/api/v1/health/ready");

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: "ready", database: "up" });
    });

    it("GET /api/v1/health/ready menjawab 503 saat database tidak bisa dihubungi", async () => {
        jest.spyOn(AppDataSource, "query").mockRejectedValueOnce(new Error("connect ECONNREFUSED 10.0.0.5:5432"));

        const res = await request(app).get("/api/v1/health/ready");

        expect(res.status).toBe(503);
        expect(res.body).toEqual({ status: "not_ready", database: "down" });
    });

    it("jawaban 503 tidak membocorkan pesan error mentah", async () => {
        jest.spyOn(AppDataSource, "query").mockRejectedValueOnce(new Error("password authentication failed for user admin"));

        const res = await request(app).get("/api/v1/health/ready");

        expect(JSON.stringify(res.body)).not.toMatch(/password|admin|ECONNREFUSED|stack/i);
    });
});