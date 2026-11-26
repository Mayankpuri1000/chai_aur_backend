import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { type Request, type Response } from "express";
import User from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

export const registerUser = async (req: Request, res: Response) => {
  try {
    // 1. Get user details from frontend
    const { fullName, email, username, password } = req.body;
    console.log("email: ", email);

    // 2. Validation - Not empty
    if (
      [fullName, email, username, password].some(
        (field) => field?.trim() === "",
      )
    ) {
      throw new ApiError(400, "All fields are required");
    }

    // 3. Check if user already exists: username or email
    const existedUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existedUser) {
      throw new ApiError(409, "User with email or username already exists");
    }

    // 4. Check for images, coverImage and avatar
    const files =
      req.files && !Array.isArray(req.files) ? req.files : undefined;
    const avatarLocalPath = files?.avatar?.[0]?.path;
    const coverImageLocalPath = files?.coverImage?.[0]?.path;

    if (!avatarLocalPath || !coverImageLocalPath) {
      throw new ApiError(400, "Avatar and Cover Image are required.");
    }

    // 5. Upload them to cloudinary
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if (!avatar) {
      throw new ApiError(400, "Avatar is required.");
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
    if(!createdUser){
        throw new ApiError(500, "Something went wrong while registering a user")
    }

    // 9. Return the response
    return res.status(201).json(
        new ApiResponse(201, createdUser, "User registered successfully")
    )
    
  } catch (error) {
    throw new ApiError(500, "Something went wrong!!!");
  }
};

export const loginUser = async (req: Request, res: Response) => {};
