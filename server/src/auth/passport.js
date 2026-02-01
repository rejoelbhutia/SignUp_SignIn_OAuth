import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/user.model.js';
import dotenv from 'dotenv';

dotenv.config();

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "http://localhost:5000/api/auth/google/callback"
},
  async (accessToken, refreshToken, profile, done) => {
    // THIS FUNCTION RUNS AFTER USER LOGS IN

    try {
      console.log("Google Profile:", profile); // You will see the ID here in terminal

      // 1. Check if user exists using the GOOGLE ID
      const existingUser = await User.findByGoogleId(profile.id);

      if (existingUser) {
        // User exists, let them in
        return done(null, existingUser);
      }

      // 2. If no user, create one using data from Google
      const newUser = await User.create({
        google_id: profile.id,          // <--- GETTING THE ID HERE
        name: profile.displayName,      // <--- GETTING NAME HERE (Fixed from fullname)
        email: profile.emails[0].value  // <--- GETTING EMAIL HERE
      });

      return done(null, newUser);

    } catch (err) {
      return done(err, null);
    }
  }
));

passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: "http://localhost:5000/api/auth/github/callback"
},

async (accessToken, refreshToken, profile, done) => {
  try {
    console.log("Github Profile: ", profile);

    const existingUser = await User.findByGitHubId(profile.id);

    if (existingUser) {
      return done(null, existingUser);
    };

    const newUser = await User.create({
      github_id: profile.id,          // <--- GETTING THE ID HERE
        name: profile.displayName,      // <--- GETTING NAME HERE (Fixed from fullname)
        email: profile.emails[0].value
    });

    return done(null, newUser);
    
  } catch (error) {
    return done(error, null)
  }
}));

// These two functions tell Passport how to manage the "Session" (Cookie)
passport.serializeUser((user, done) => {
  done(null, user.id); // Save only the database ID to the cookie
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});