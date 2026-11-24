import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"; 

export interface IVideo {
    videoFile: string;
    thumbnail: string;
    title: string;
    description: string;
    duration: number;
    views: number;
    isPublished: boolean;
    owner: mongoose.Types.ObjectId;
}

const videoSchema = new mongoose.Schema<IVideo>({
    videoFile: {
        type: String, //Cloudinary URL
        required: true
    },

    thumbnail: {
        type: String, //Cloudinary URL
        required: true
    },

    title: {
        type: String,
        required: true,
    },

    description: {
        type: String,
        required: true,
    },

    duration: {
        type: Number, // Gets information from Cloudinary
        required: true,
    },

    views: {
        type: Number,
        default: 0
    },

    isPublished: {
        type: Boolean,
        default: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true });

videoSchema.plugin(mongooseAggregatePaginate);

const Video = mongoose.model<IVideo>("Video", videoSchema);

export default Video;