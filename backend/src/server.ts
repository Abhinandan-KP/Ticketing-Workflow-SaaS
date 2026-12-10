import { env } from './config/env.js';
import { app } from './app.js';
import { logger } from './utils/logger.js';

app.listen(env.PORT, () => {
  logger.info(`Server chal raha hai: http://localhost:${env.PORT}`);
});