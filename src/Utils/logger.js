/**
 * ============================================================
 * fleet_iuc IUC - Logger (Winston)
 * ============================================================
 * Logger centralisé avec niveaux (error, warn, info, debug).
 * En production : logs JSON structurés.
 * En développement : logs colorés lisibles.
 */

const { createLogger, format, transports } = require("winston");

const { combine, timestamp, printf, colorize, errors } = format;

// Format personnalisé pour le développement
const devFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: combine(
      timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
      errors({ stack: true })
  ),
  transports: [
    new transports.Console({
      format:
          process.env.NODE_ENV === "production"
              ? combine(format.json())
              : combine(colorize(), devFormat),
    }),
  ],
});

module.exports = logger;
