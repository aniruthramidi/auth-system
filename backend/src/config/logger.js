import winston from 'winston';
import config from './environment.js';

const { format, transports } = winston;

const enumerateErrorFormat = format((info) => {
  if (info instanceof Error) {
    Object.assign(info, { message: info.stack });
  }
  return info;
});

const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  format: format.combine(
    enumerateErrorFormat(),
    config.NODE_ENV === 'development' ? format.colorize() : format.uncolorize(),
    format.splat(),
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(({ timestamp, level, message }) => `${timestamp} [${level}]: ${message}`)
  ),
  transports: [
    new transports.Console({
      stderrLevels: ['error'],
    }),
  ],
});

export default logger;
