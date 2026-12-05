import type {NextFunction, Request, Response} from "express";
import { ApiError } from "../utils/apiError.js";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const verifyJWT = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")
    
        if(!token){
            // ! Unauthorized access
            throw new ApiError(401, "Unauthorized access")
        }
    
        const decodedInfo = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);
    
        if (typeof decodedInfo === "string" || !("id" in decodedInfo) || typeof decodedInfo.id !== "string") {
            throw new ApiError(401, "Unauthorized access");
        } // Type check of decoded token
    
        const user = await User.findById(decodedInfo?.id).select("-password, -refreshToken");
    
        if (!user) {
            // TODO: Discuss about frontend handling of this error, should we log out the user or just show an error message?
          throw new ApiError(401, "Invalid access token");
        }
    
        (req as Request & { user: typeof user }).user = user;

        next();
        
    } catch (error) {
        throw new ApiError(401, "Invalid Access Token")
    }
}