import dotenv from "dotenv";

dotenv.config({ path: ".env.test", override: true });

if (!process.env.DB_NAME || !process.env.DB_NAME.endsWith("_test")) {
    throw new Error(`Test harus memakai database berakhiran _test, bukan "${process.env.DB_NAME}"`);
}