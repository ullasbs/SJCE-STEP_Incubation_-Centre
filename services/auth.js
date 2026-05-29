const jwt=require("jsonwebtoken");

const secretKey = "sjce_step_hr";


const setToken
=(user)=>{
const payload={
    id:user._id,
    email:user.email,
    role:user.role,
};
return jwt.sign(payload,secretKey);
}


const verifyToken=(token)=>{
    try{
    return jwt.verify(token,secretKey);}
catch(error){
    return null;
}
}



module.exports={setToken, verifyToken};  