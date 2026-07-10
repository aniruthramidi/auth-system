import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import requestLogger from './middleware/requestLogger.js';
import { errorConverter, errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import ApiError from './utils/ApiError.js';

const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);

// API routes mounted on /v1
app.use('/v1', routes);

app.use((req, res, next) => {
  next(new ApiError(404, 'Resource not found'));
});

app.use(errorConverter);
app.use(errorHandler);

export default app;
