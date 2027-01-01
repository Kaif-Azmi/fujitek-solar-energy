import "./setup";
import { MongoClient } from "mongodb";
import { NextRequest } from "next/server";
import { afterAll, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

const uri = process.env.MONGODB_URI;
if (!uri?.startsWith("mongodb://127.0.0.1:")) throw new Error("Expected MongoMemoryServer");
const client = new MongoClient(uri);
const db = client.db("contact_test");
vi.mock("@/lib/mongodb", () => ({ getDb: async () => db }));
afterAll(async () => { await client.close(); });

function inquire(phone: string, message = "Request a quote") {
  return POST(new NextRequest("http://localhost/api/contact", {
    method: "POST",
    body: JSON.stringify({
      name: "Test", email: "test@example.com", company: " Test Company ",
      location: "Delhi", service: "Solar Panels", phone, message,
    }),
  }));
}

it("saves the company and updates the same lead on a repeat inquiry", async () => {
  const first = await inquire("+91 98765 43210");
  expect(first.status).toBe(200);
  const { leadId } = await first.json();
  expect(leadId).toMatch(/^[a-f0-9]{24}$/);
  const repeat = await inquire("9876543210", "Updated quantity");
  expect((await repeat.json()).leadId).toBe(leadId);
  expect(await db.collection("leads").findOne({ phone: "9876543210" })).toMatchObject({
    company: "Test Company", serviceInterested: "Solar Panels",
    interactionCount: 2, requirement: "Updated quantity",
  });
});

it("rejects incomplete inquiries", async () => {
  expect((await inquire("123")).status).toBe(400);
  expect((await inquire("9876543210", "   ")).status).toBe(400);
});
