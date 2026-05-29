import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/trips/:path*",
    "/expenses/:path*",
    "/itinerary/:path*",
    "/ai/:path*",
    "/settings/:path*",
  ],
};
