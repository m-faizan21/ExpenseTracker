import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        // Hardcoded string ki jagah humne .env wala variable use kiya h
        await mongoose.connect(process.env.MONGO_URL);
        console.log("DB CONNECTED");
    } catch (error) {
        console.log("DB Connection Error: ", error.message);
        process.exit(1); // Agar connect nahi hua toh app yahi ruk jaye
    }
}


































