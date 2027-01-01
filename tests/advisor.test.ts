import "./setup";
import { MongoClient } from "mongodb";
import { NextRequest } from "next/server";
import { afterAll, expect, it, vi } from "vitest";
import { POST } from "@/app/api/chat/route";

const uri = process.env.MONGODB_URI;
if (!uri?.startsWith("mongodb://127.0.0.1:")) throw new Error("Expected MongoMemoryServer");
const client = new MongoClient(uri);
const db = client.db("advisor_test");
vi.mock("@/lib/mongodb", () => ({ getDb: async () => db }));
vi.mock("@/lib/scheme-engine", () => ({ getActiveSchemesByState: async () => [] }));
vi.mock("@/lib/gemini", () => ({ generateResponse: async () => "Test answer" }));
vi.stubEnv("CHAT_SESSION_SECRET", "isolated-advisor-test");
afterAll(async () => {
  vi.unstubAllEnvs();
  await client.close();
});

function chat() {
  let cookie = "";
  return async (message: string, extra = {}) => {
    const response = await POST(new NextRequest("http://localhost/api/chat", {
      method: "POST", headers: { cookie }, body: JSON.stringify({ message, ...extra }),
    }));
    const session = response.cookies.get("chat_session");
    if (session) cookie = "chat_session=" + session.value;
    return response.json();
  };
}

it("reviews and edits a callback before saving the confirmed details", async () => {
  const send = chat();
  expect((await send("Calculate my solar savings")).stage).toBe("bill_capture");
  expect((await send("1000000")).stage).toBe("bill_capture");
  expect((await send("₹3,500")).stage).toBe("state_capture");
  expect((await send("दिल्ली")).stage).toBe("segment_capture");
  expect((await send("घर")).stage).toBe("ownership_capture");
  expect((await send("अपना घर")).stage).toBe("timeline_capture");
  const estimate = await send("within 3 months");
  expect(estimate.stage).toBe("result_presentation");
  expect(estimate.data.systemSizeKW).toBe(3.5);
  const details = { name: "Test Customer", phone: "9876543210" };
  const review = () => send("Review callback details", { contact: details });
  expect((await review()).stage).toBe("contact_confirmation");
  expect((await send("EDIT")).stage).toBe("contact_name_capture");
  details.name = "सौर ग्राहक";
  expect((await review()).stage).toBe("contact_confirmation");
  expect(await db.collection("leads").countDocuments()).toBe(0);
  expect((await send("YES")).type).toBe("lead_captured");
  expect(await db.collection("leads").findOne({ phone: details.phone })).toMatchObject({
    ...details, monthlyBill: 3500, state: "Delhi",
  });
  expect((await send("Calculate my solar savings", { fresh: true })).stage).toBe("bill_capture");
});

it("keeps subsidy questions separate from the billing flow and retains the selected state", async () => {
  const send = chat();
  const reply = await send("What solar subsidies are available in Gujarat?", { locale: "hi" });
  expect(reply.data).toBe("Test answer");
  expect((await send("₹4,250")).stage).toBe("segment_capture");
  expect((await send("commercial")).stage).toBe("timeline_capture");
});

it("rejects invalid and out-of-sequence contact forms", async () => {
  const send = chat();
  const contact = { name: "Test Customer", phone: "123" };
  expect((await send("Review details", { contact })).error).toBe("invalid_input");
  contact.phone = "9876543210";
  expect((await send("Review details", { contact })).error).toBe("session_changed");
});
