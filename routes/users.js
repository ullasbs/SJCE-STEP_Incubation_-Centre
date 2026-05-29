const router=require("express").Router();
const {handleSignup,handleSignin,handleVerifyToken,handleRequestPasswordReset,handleVerifyResetToken,handleResetPassword}=require("../controllers/users");
const {authentication}=require("../middlewares/auth");


router.post("/signup",handleSignup);
router.post("/signin",handleSignin);
router.post("/forgot-password",handleRequestPasswordReset);
router.get("/reset-password/verify", handleVerifyResetToken);
router.post("/reset-password", handleResetPassword);
router.get("/verify-token",authentication(),handleVerifyToken);



module.exports=router;