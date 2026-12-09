import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { notFound, errorHandler } from './middleware/error';
import router from './routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'coffeeshop-backend' });
});

app.use('/api', router);

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`CoffeeShop API running on http://localhost:${env.port}`);
});

export default app;
