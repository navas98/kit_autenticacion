const {
    PORT=3000,
    SALT_ROUND: SALT_ROUND_RAW=1, //Produccion 10, test 1
    JWT_SECRET
} = process.env

export { PORT, JWT_SECRET }
export const SALT_ROUND = Number(SALT_ROUND_RAW)
