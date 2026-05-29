const mongoose = require('mongoose');
const {createHmac,randomBytes} = require('crypto');
const {setToken} = require('../services/auth');


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    salt: {
        type: String
    },
    role: {
        type: String,
        enum: ['admin', 'employee'],
        default: 'employee',
    },
    // Password reset fields (store a hashed token and expiry time)
    resetPasswordTokenHash: {
        type: String
    },
    resetPasswordTokenExpires: {
        type: Date
    },
    createdAt:{
        type: Date,
        default: Date.now,
    }

},
{timestamps: true});


userSchema.pre("save", async function () {
    // If password hasn't been modified, skip hashing
    if(!this.isModified("password")){
        return;
    }
    
    // Generate salt and hash password
    const salt= randomBytes(16).toString("hex");
    const hashedPassword= createHmac("sha256", salt)
        .update(this.password)
        .digest("hex");
    
    this.password= hashedPassword;
    this.salt= salt;
    // No next() needed with async functions!
});


userSchema.statics.matchThePasswordAndGenerateToken= async function(email,password){
    const user= await this.findOne({email});
    if(!user){
        throw new Error("Invalid email or password");
    }
    const hashedPassword= createHmac("sha256",user.salt)
    .update(password)       
    .digest("hex");
    if(hashedPassword !== user.password){
        throw new Error("Invalid email or password");
    }
    const token=setToken(user);
    return token;
};

const User = mongoose.model('User', userSchema);

module.exports = User;




