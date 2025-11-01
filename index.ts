import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from 'dotenv'
import bodyParser from "body-parser";
import cookieParser from "cookie-parser"; 
import connectDb from "./config/dbConnect";
import authRoutes from './routes/authRoutes'
import productRoutes from './routes/productRoutes'
import cartRoutes from './routes/cartRoutes'
import wishListRoutes from "./routes/wishlistRoutes";

dotenv.config();

const PORT  = process.env.PORT || 8000
const app = express();


const corsOption = {
    origin: process.env.FRONTEND_URL,
    credentials: true,
}


app.use(cors(corsOption));
app.use(express.json());
// app.use(bodyParser.json())
app.use(cookieParser())

connectDb()

//api endpoint
app.use((req, res, next) => {
  console.log(`➡️  ${req.method} ${req.originalUrl}`);
  next();
});
app.use('/api/auth',authRoutes)
app.use('/api/product',productRoutes)
app.use('/api/cart',cartRoutes)
app.use('/api/wishlist',wishListRoutes)

app.get("/h", (req: Request, res: Response) => {
  res.send("Hello TypeScriptttttttt + Express!");
});

app.listen(PORT, () => {
  console.log(`Server running attttt http://localhost:${PORT}`);
});
