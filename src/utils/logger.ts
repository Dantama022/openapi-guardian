import chalk from 'chalk';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levels: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

let currentLevel: LogLevel = 'info';

export const logger = {
  setLevel(level: LogLevel): void {
    currentLevel = level;
  },

  debug(message: string, ...args: unknown[]): void {
    if (levels[currentLevel] <= levels.debug) {
      process.stderr.write(chalk.gray(`[DEBUG] ${message}`) + '\n');
      if (args.length > 0) process.stderr.write(chalk.gray(JSON.stringify(args, null, 2)) + '\n');
    }
  },

  info(message: string, ...args: unknown[]): void {
    if (levels[currentLevel] <= levels.info) {
      process.stderr.write(chalk.cyan(`[INFO]  ${message}`) + '\n');
      if (args.length > 0) process.stderr.write(chalk.cyan(JSON.stringify(args, null, 2)) + '\n');
    }
  },

  warn(message: string, ...args: unknown[]): void {
    if (levels[currentLevel] <= levels.warn) {
      process.stderr.write(chalk.yellow(`[WARN]  ${message}`) + '\n');
      if (args.length > 0) process.stderr.write(chalk.yellow(JSON.stringify(args, null, 2)) + '\n');
    }
  },

  error(message: string, ...args: unknown[]): void {
    if (levels[currentLevel] <= levels.error) {
      process.stderr.write(chalk.red(`[ERROR] ${message}`) + '\n');
      if (args.length > 0) process.stderr.write(chalk.red(JSON.stringify(args, null, 2)) + '\n');
    }
  },
};
