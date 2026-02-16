import { Router } from 'express';
import { campaignsRouter } from './campaigns';
import { charactersRouter } from './characters';
import { srdRouter } from './srd';

const apiRouter = Router();
apiRouter.use('/campaigns', campaignsRouter);
apiRouter.use('/characters', charactersRouter);
apiRouter.use('/srd', srdRouter);

export { apiRouter };
