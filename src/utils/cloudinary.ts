import { v2 as cloudinary } from "cloudinary";
import fs from "node:fs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Delete a local temp file without throwing if it's already gone
export const removeLocalFile = (localFilePath?: string) => {
  if (localFilePath && fs.existsSync(localFilePath)) {
    fs.unlinkSync(localFilePath);
  }
};

export const uploadOnCloudinary = async (localFilePath: string) => {
  try {
    if (!localFilePath) return null;

    // upload the file on cloudinary
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    console.log("🔥🔥🔥 File has been uploaded successfully on cloudinary", response.url);

    return response;
  } catch (error) {
    console.log("❌ Cloudinary upload error: ", error);
    return null;
  } finally {
    // The local copy is only temporary: remove it whether the upload worked or not
    removeLocalFile(localFilePath);
  }
};
