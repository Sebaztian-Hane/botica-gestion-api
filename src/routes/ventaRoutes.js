import { Router } from 'express';
import {
  obtenerVentas,
  procesarVenta,
  generarJsonComprobante
} from '../controllers/ventaController.js';

const router = Router();

router.get('/', obtenerVentas);
router.post('/', procesarVenta);
router.get('/:id/json', generarJsonComprobante);

export default router;