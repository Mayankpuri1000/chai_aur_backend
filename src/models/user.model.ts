import mongoose from "mongoose";

export interface IUser {
    username: string;
    email: string;
    fullName: string;
    avatar: string;
    coverImage?: string;
    watchHistory: mongoose.Types.ObjectId[];
    password: string;
    refreshToken?: string;
}

const userSchema = new mongoose.Schema<IUser>({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },

    fullName: {
        type: String, 
        required: true, 
        trim: true,
        index: true
    },

    avatar: {
        type: String, //Cloudinary URL
        required: true
    },
    
    coverImage: {
        type: String, //Cloudinary URL
    },

    watchHistory: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video"
        }
    ],

    password: {
        type: String,
        required: [true, "Password is required"]
    },

    refreshToken: {
        type: String,
    }
}, { timestamps: true });

const User = mongoose.model<IUser>("User", userSchema);

export default User;