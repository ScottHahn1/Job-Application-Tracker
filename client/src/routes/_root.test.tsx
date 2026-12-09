import { http, HttpResponse } from "msw";
import { describe, expect, test } from "vitest";
import { server } from "../mocks/setup";
import { getUser, refreshAccessToken } from "../utils/user";

describe("authenticates user", () => {
  test("returns null if refresh token is missing", async () => {
    server.use(
      http.post(`${import.meta.env.VITE_API_URL}/api/users/refresh-token`, () => {
        return HttpResponse.json(
          { message: "No refresh token provided." },
          { status: 401 }
        )
      })
    )

    expect(await refreshAccessToken()).toBeNull();
  })

  test("returns success message if refresh token is valid", async () => {
    const response = await refreshAccessToken();
    
    expect(response).toEqual({ message: "New access token issued." });
  })

  test("returns null if user is not authenticated", async () => {
    server.use(
      http.post(`${import.meta.env.VITE_API_URL}/api/users/me`, () => {
        return HttpResponse.json(
          { message: "Authentication required. Please provide a valid token." },
          { status: 401 }
        )
      })
    )

    expect(await getUser()).toBeNull();
  })

  test("returns user data if user is authenticated", async () => {
    const response = await getUser();

    expect(response).toEqual(
      {
        "email": "noone@email.com",
        "id": 3
      }
    )
  })

  test("returns null if user is not found", async () => {
    server.use(
      http.post(`${import.meta.env.VITE_API_URL}/api/users/me`, () => {
        return HttpResponse.json(
          { message: "User not found." },
          { status: 404 }
        )
      })
    )

    expect(await getUser()).toBeNull();
  })
});