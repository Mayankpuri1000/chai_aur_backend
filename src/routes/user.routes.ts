import { Router } from "express";
import { changePassword, getCurrentUser, loginUser, logOutUser, refreshAuthToken, registerUser } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

export const userRouter = Router();

userRouter.post(
  "/register",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser,
);

userRouter.post("/login", loginUser);

userRouter.post("/logout", verifyJWT, logOutUser);

userRouter.post("/refresh-token", refreshAuthToken);

userRouter.post("/forgot-password", changePassword);

userRouter.get("/:id", getCurrentUser);
