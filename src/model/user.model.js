import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            minLength : 3,
            maxLenght : 20,
        },
        email:{
            type: String,
            required: true,
            match: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,
        },
        passwordHash:{
            type: String,
            required: true,
        },
        refreshToken:{  
            type: String,
        }
})

const UserModel = mongoose.model("Users", userSchema);

export default UserModel;