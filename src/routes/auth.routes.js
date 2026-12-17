import{ Router }from "express";
import UserModel from "../model/user.model.js";
import bcrypt from "bcryptjs";     
import { generateTokens, verifyAccessToken, verifyRefreshToken } from "../utils/auth.js";

const router = Router();

// register route @POST /api/auth/register

router.post("/register", async (req, res)=>{
     const { name, email, password } = req.body;

     const isUserExists = await UserModel.findOne({email});
     if(isUserExists){
          return res.status(400).json({
               message : "User already exists",
               errors : [
                    {
                         field : "email",
                         message : "User already exists"
                    }
               ]
          })
     }

     const user = new UserModel({
          name,
          email,
          passwordHash : await bcrypt.hash(password, 12)
     })

     const { accessToken, refreshToken } = generateTokens({userId: user._id})

     user.refreshToken = refreshToken;
     await user.save();

     res.cookie("refreshToken", refreshToken, {
          httpOnly: true,
     })


     res.status(201).json({
          message : "User created successfully",
          data:{
               name: user.name,
               email: user.email
          },
          accessToken
     })
})

// login route @POST /api/auth/login

router.get("/me", async (req, res)=>{
     const accessToken = req.headers.authorization?.split(" ")[1];
     if(!accessToken){
          return res.status(401).json({
               message : "Unauthorized"
          })
     }

     const decoded = verifyAccessToken(accessToken);

     const user = await UserModel.findById(decoded.id);

     res.status(200).json({
          message : "User found",
          data: {
               name: user.name,
               email: user.email
          }
     })
})

// refresh token route @POST /api/auth/refresh

router.post("/refresh", async (req, res)=>{
     const refreshToken = req.cookie.refreshToken;

     if(!refreshToken){
          return res.status(401).json({
               message: "unauthorized, refresh token not found"
          })
     }

     const decoded = verifyRefreshToken(refreshToken);

     const user = await UserModel.findById(decoded.id);

     if(refreshToken !== user.refreshToken){
          user.refreshToken = null;
          await user.save();

          return res.status(401).json({
               message: "unauthorized, refresh token mismatch",
          })
     }

     const { accessToken, refreshToken: newRefreshToken} = generateTokens({userId: user._id})

     res.cookie("refreshToken", newRefreshToken, {httpOnly: true});
     
     user.refreshToken = newRefreshToken

     await user.save();

     res.status(200).json({
          message: "Token refreshed successfully",
          accessToken
     })
})

export default router;