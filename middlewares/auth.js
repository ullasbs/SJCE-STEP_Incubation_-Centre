const {verifyToken}=require("../services/auth");


const authentication =()=>{
    return (req,res,next)=>{
    req.user=null;
    
    // Try to get token from cookies first, then from Authorization header
    let token = req.cookies?.token;
    
    // If no cookie, check Authorization header
    if(!token){
        const authHeader = req.headers.authorization;
        if(authHeader && authHeader.startsWith('Bearer ')){
            token = authHeader.substring(7); // Remove 'Bearer ' prefix
        }
    }
    
    if(!token){
        return next();
    }
    
    const userPayload=verifyToken(token);
    if(!userPayload){
        return next();
    }
    
    req.user=userPayload;
    return next();
    }
}

const authorization=(roles)=>{
    return (req,res,next)=>{
       

        if(!req.user){
            return res.status(401).json({message:"Unauthorized"});
        }
        
            const roleList = Array.isArray(roles) ? roles : [roles];
            if (!roleList.length || roleList.some(role => typeof role !== "string")) {
                return res.status(500).json({ message: "Invalid role configuration" });
            }

            const userRole = req.user.role;
        
            if (typeof userRole !== "string") {
                return res.status(403).json({ message: "User role missing or invalid" });
            }

            if (!roleList.includes(userRole)) {
                return res.status(403).json("doesn't match the role");
            }
     
        return next();
    }
}







module.exports={authentication,authorization};