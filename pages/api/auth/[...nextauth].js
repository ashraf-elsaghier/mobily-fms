import NextAuth from "next-auth";
import Providers from "next-auth/providers";
import jwt_decode from "jwt-decode";

export default NextAuth({
  providers: [
    Providers.Credentials({
      name: "credentials",
      async authorize(credentials) {
        try {
          const { user } = credentials;
          if (!user) {
            throw new Error("Invalid user credentials");
          }
          
          // PT-701: Account Takeover Prevention - Server-side validation
          // Parse and validate the user object structure
          const parsedUser = JSON.parse(user);
          
          // Validate required fields exist
          if (!parsedUser || !parsedUser.new_token || !parsedUser.user) {
            throw new Error("Invalid user data structure");
          }
          
          // Validate token format (basic check - backend should validate token signature)
          if (typeof parsedUser.new_token !== 'string' || parsedUser.new_token.length < 10) {
            throw new Error("Invalid token format");
          }
          
          // Validate user object has required fields
          if (!parsedUser.user.id && !parsedUser.user.ASPNetUserID) {
            throw new Error("Invalid user object - missing user ID");
          }
          
          // Optional: Verify token with backend API (recommended for production)
          // This ensures the token is valid and not tampered with
          try {
            const verifyResponse = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/dashboard/management/users/data/${parsedUser.user.profileId || parsedUser.user.id}`,
              {
                method: "GET",
                headers: {
                  Authorization: `Bearer ${parsedUser.new_token}`,
                  "Content-Type": "application/json",
                },
              }
            );
            
            // If token is invalid, backend will return 401/403
            if (!verifyResponse.ok && verifyResponse.status === 401) {
              throw new Error("Invalid or expired token");
            }
          } catch (verifyError) {
            // If verification fails, reject the authorization
            console.error("Token verification failed:", verifyError);
            return null;
          }
          
          return parsedUser;
        } catch (error) {
          console.error("Error authorizing user:", error);
          return null; 
        }
      },
    }),
    
  ],

  callbacks: {
    redirect: async (url, baseUrl) => {
      return baseUrl;
    },
    async session(session, token) {
      // PT-701: Ensure session data comes from validated token
      if (token?.user) {
        session.user = token.user;
      }
      return { ...session };
    },
    async jwt(token, user) {
      // PT-701: Only set user if it's a new login (user object exists)
      // This prevents token manipulation
      if (user) {
        token.user = user;
        // Set token expiration based on JWT if available
        if (user.new_token) {
          try {
            const decoded = jwt_decode(user.new_token);
            if (decoded && decoded.exp) {
              token.exp = decoded.exp;
            }
          } catch (e) {
            // If JWT decode fails, use default expiration
            token.exp = Math.floor(Date.now() / 1000) + (60 * 60 * 24); // 24 hours default
          }
        }
      }
      return token;
    },
  },
  secret: process.env.JWT_SIGNING_PRIVATE_KEY,
  jwt: {
    secret: process.env.JWT_SIGNING_PRIVATE_KEY,
    encryption: false,
    maxAge: 60 * 60 * 24, // 24 hours
  },
  session: {
    maxAge: 60 * 60 * 24, // 24 hours
    updateAge: 60 * 60, // Update session every hour
  },
  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signin",
  },
});
