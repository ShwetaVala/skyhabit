import { jsonOk } from "@/lib/api-response";

export async function POST() {
  const response = jsonOk({ message: "Logged out" });
  response.cookies.set("skyhabit_token", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}
