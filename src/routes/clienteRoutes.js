import { Router } from 'express';
import { consultarClientePorDocumento } from '../controllers/clienteController.js';

const router = Router();

router.post('/consultar-documento', consultarClientePorDocumento);

export default router;