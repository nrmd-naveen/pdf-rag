import express from 'express';
import { registerUser, loginUser, loginAdmin } from '../controllers/authController.js';

const authRoutes = express.Router();

authRoutes.post('/register', registerUser);
authRoutes.post('/login', loginUser);
authRoutes.post('/admin/login', loginAdmin);

export default authRoutes;