import User from "../models/userModel.js";
import validator from 'validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRES = process.env.TOKEN_EXPIRES || "25h";

// for testing if .env is working or notconsole.log("Mera Secret Key Hai:", process.env.JWT_SECRET);

const createToken = (userId) =>{
    return jwt.sign({id: userId}, JWT_SECRET, {expiresIn: TOKEN_EXPIRES});
}

// REGISTER A USER
export async function registerUser(req, res) {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: "All fields are required." });
    }
    if (!validator.isEmail(email)) {
        return res.status(400).json({ 
            success: false, 
            message: "Please enter a valid email." });
    }
    if (!validator.isLength(password, { min: 8 })) {
        return res.status(400).json({ 
            success: false, 
            message: "Password must be at least 8 characters long." });
    }

    try {
        if(await User.findOne({ email})){
            return res.status(400).json({
                success: false,
                message: "Email already exists."
            });
        }

        const hashed =  await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password: hashed});
        const token = createToken(user._id);
        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "An error occurred while registering the user."
        });
    }
}

// TO LOGIN A USER
export async function loginUser(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: "Both fields are required." });
    }

    try {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ 
            success: false, 
            message: "Invalid email or password." });
      } 
      
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(400).json({ 
            success: false, 
            message: "Invalid email or password." });
      }

      const token = createToken(user._id);
      res.status(200).json({
        success: true,
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
      });
    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "An error occurred while logging in the user."
        });
    }
}

// TO GET LOGGED-IN USER INFO
export async function getCurrentUser(req, res) {
    try {
        const user = await User.findById(req.user.id).select("name email");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }
        res.status(200).json({success: true,user});
    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching user info."
        });
    }
}

// TO UPDATE USER INFO
export async function updateProfile(req, res) {
    const { name, email } = req.body;
    if (!name || !email || !validator.isEmail(email)) {
        return res.status(400).json({ 
            success: false, 
            message: "Valid email and name are required." });
    }

    try {
        const exists = await User.findOne({ email, _id: { $ne: req.user.id } });
        if (exists) {
            return res.status(400).json({
                success: false,
                message: "Email already in use by another account."
            });
        }

        const user = await User.findByIdAndUpdate(req.user.id, { name, email }, { new: true, runValidators: true, select: "name email" });
        res.status(200).json({ success: true, user });

    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "An error occurred while updating the user."
        });
    }
}

// TO UPDATE USER PASSWORD
export async function updatePassword(req, res) {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || !validator.isLength(newPassword, { min: 8 })) {
        return res.status(400).json({ 
            success: false, 
            message: "Password invalid or too short." });
    }
    try {
        const user = await User.findById(req.user.id).select("password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const match = await bcrypt.compare(currentPassword, user.password);
        if (!match) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "An error occurred while updating the user's password."
        });
    }
}
