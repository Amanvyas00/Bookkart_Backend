import express from 'express'
import { authenticatedUser } from '../midddleware/authMiddleware'
import { multerMiddleware } from '../config/cloudnaryConfig'
import * as ProductController from '../controllers/productController'

const router = express.Router();

    router.post('/',authenticatedUser,multerMiddleware,ProductController.createProduct)
    router.get('/',authenticatedUser,ProductController.getAllProducts)
    router.get('/:id',authenticatedUser,ProductController.getProductById)
    router.delete('/seller/:productId',authenticatedUser,ProductController.deleteProduct)
    router.delete('/seller/:sellerId',authenticatedUser,ProductController.getProductBySellerId)

export default router;