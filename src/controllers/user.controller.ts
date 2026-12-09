import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { type Request, type Response } from "express";
import User from "../models/user.model.js";
import { removeLocalFile, uploadOnCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";

export const generateAuthTokens = async (
  userId: string,
): Promise<{ accessToken: string; refreshToken: string }> => {
  try {
    const user = await User.findById(userId);

    const tokenUser = user as typeof user & {
      generateAccessToken: () => string;
      generateRefreshToken: () => string;
    };

    const accessToken = tokenUser.generateAccessToken();
    const refreshToken = tokenUser.generateRefreshToken();

    tokenUser.refreshToken = refreshToken;
    await tokenUser.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating access and refresh tokens",
    );
  }
};

export const registerUser = async (req: Request, res: Response) => {
  const files = req.files && !Array.isArray(req.files) ? req.files : undefined;
  const avatarLocalPath = files?.avatar?.[0]?.path;
  const coverImageLocalPath = files?.coverImage?.[0]?.path;

  try {
    // 1. Get user details from frontend
    const { fullName, email, username, password } = req.body ?? {};

    // 2. Validation - Not empty (also catches fields that are missing entirely)
    if (
      [fullName, email, username, password].some(
        (field) => typeof field !== "string" || field.trim() === "",
      )
    ) {
      throw new ApiError(400, "All fields are required");
    }

    // 3. Check if user already exists: username or email
    const existedUser = await User.findOne({
      $or: [{ email }, { username: username.toLowerCase() }],
    });

    if (existedUser) {
      throw new ApiError(409, "User with email or username already exists");
    }

    // 4. Check for images: avatar is required, coverImage is optional
    if (!avatarLocalPath) {
      throw new ApiError(400, "Avatar is required.");
    }

    // 5. Upload them to cloudinary (coverImage only if one was sent)
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = coverImageLocalPath
      ? await uploadOnCloudinary(coverImageLocalPath)
      : null;

    if (!avatar) {
      throw new ApiError(500, "Failed to upload avatar.");
    }

    // 6. Create user object - create entry in database
    const user = await User.create({
      fullName,
      avatar: avatar.url,
      coverImage: coverImage?.url || "",
      email,
      password,
      username: username.toLowerCase(),
    });

    // 7. Remove password and refreshToken field from response
    const createdUser = await User.findById(user._id).select(
      "-password -refreshToken",
    );

    // 8. Check for user creation
    if (!createdUser) {
      throw new ApiError(500, "Something went wrong while registering a user");
    }

    console.log(req.files);
    // 9. Return the response
    return res
      .status(201)
      .json(new ApiResponse(201, createdUser, "User registered successfully"));
  } finally {
    // If we bailed out before uploading, don't leave temp files lying around
    removeLocalFile(avatarLocalPath);
    removeLocalFile(coverImageLocalPath);
  }
};

export const loginUser = async (req: Request, res: Response) => {
  // 1. Get user details (email, password) from user
  const { email, password } = req.body ?? {};

  // 2. Check for the email
  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  // 3. Find the user
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // 4. Password check
  const passwordUser = user as typeof user & {
    isPasswordCorrect: (password: string) => Promise<boolean>;
  };

  const isPasswordValid = await passwordUser.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Please enter the correct password");
  }

  // 5. Generate Access and Refresh Token
  const { accessToken, refreshToken } = await generateAuthTokens(
    user._id.toString(),
  );

  // 6. Send cookies
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken",
  ); // Another db call

  const options = {
    httpOnly: true,
    secure: true,
  };
  // 7. Return the response
  // * Main response sent to the user
  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "User logged in successfully",
      ),
    );
};

export const logOutUser = async (req: Request, res: Response) => {
    await User.findByIdAndUpdate(
      (req as Request & { user: { _id: string } }).user._id,
      {
        $set: {refreshToken: undefined}
      }, {
        new: true
      }
    );

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .clearCookie("accessToken", options)
      .clearCookie("refreshToken", options)
      .json(new ApiResponse(200, null, "User logged out successfully"));
}

export const refreshAuthToken = async (req: Request, res: Response) => {
  const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken || req.headers["x-refresh-token"];

  if(!incomingRefreshToken || typeof incomingRefreshToken !== "string") {
    throw new ApiError(400, "Refresh token is required");
  }

  try {
    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET as string);
  
    if (typeof decodedToken === "string" || !("id" in decodedToken)) {
      throw new ApiError(401, "Invalid refresh token");
    }
  
    const user = await User.findById(decodedToken?.id);
  
    if(!user){
      throw new ApiError(401, "Invalid refresh token");
    }
  
    if(user.refreshToken !== incomingRefreshToken){
      throw new ApiError(401, "Refresh Token expired. Please login again.");
    }
  
    const options = {
      httpOnly: true,
      secure: true,
    }
  
    const { accessToken, refreshToken } = await generateAuthTokens(user._id.toString());
  
    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken },
          "Access and Refresh tokens generated successfully",
        ),
      );
  } catch (error) {
      throw new ApiError(401, "Invalid refresh token");
  }
}

export const changePassword = async (req: Request, res: Response) => {
  const { oldPassword, newPassword } = req.body ?? {};

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "Both old and new passwords are required");
  }

  const userId = (req as Request & { user: { _id: string } }).user._id;
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const passwordUser = user as typeof user & {
    isPasswordCorrect: (password: string) => Promise<boolean>;
  };

  const isOldPasswordValid = await passwordUser.isPasswordCorrect(oldPassword);

  if (!isOldPasswordValid) {
    throw new ApiError(401, "Old password is incorrect");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password changed successfully"));
};

export const getCurrentUser = async (req: Request, res: Response) => {
  const userId = (req as Request & { user: { _id: string } }).user._id;
  const user = await User.findById(userId).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Current user fetched successfully"));
};
