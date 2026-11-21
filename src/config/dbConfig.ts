import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(process.env.MONGODB_URI!);
    console.log(
      `✅ MongoDB connected successfully to host: ${connectionInstance.connection.host}`,
    );
  } catch (error) {
    console.log("❌ MongoDB connection error: ", error);
    process.exit(1); // Exit the process with failure
  }
};
