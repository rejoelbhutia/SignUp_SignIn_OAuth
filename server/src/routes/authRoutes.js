import express from "express"
import passport from "passport";
import { signUp, signIn, googleCallback, githubCallback } from "../controller/authController.js";
import { sendOtp } from "../controller/sendOpt.js";

const router = express.Router();

router.post("/signUp", signUp);
router.post("/signIn", signIn);
router.post("/send-otp", sendOtp);

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false })); //it prevents user to enter before getting token from user

router.get(
    "/google/callback",
    passport.authenticate("google", { session: false, failureRedirect: "http://localhost:5173" }), // TODO: Add error page
    googleCallback
);

router.get("/github", passport.authenticate("github", { scope: ["user:email"], session: false }));

router.get(
    "/github/callback",
    passport.authenticate("github", { session: false, failureRedirect: "http://localhost:5173" }), // TODO: Add error page
    githubCallback
);

export default router;