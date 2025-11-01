import express from 'express'
import { authenticatedUser } from '../midddleware/authMiddleware'
import * as wishlistController from '../controllers/wishListController'

const router = express.Router();

    router.post('/add',authenticatedUser,wishlistController.addToWishList)
    router.delete('/remove/:productId',authenticatedUser,wishlistController.removeFromWishList)
    router.get('/:userId',authenticatedUser,wishlistController.getWishListUser)
    
export default router;