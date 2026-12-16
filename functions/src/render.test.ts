import assert from "node:assert/strict";
import { mapsUrl, render, spaced } from "./render";

const base = {
  event: { name: "Lagos <Fest>", venue: "Eko Hotel", address: "Victoria Island, Lagos", when: "14 Feb 2027, 6:00 pm" },
  guestName: "Ada", code: "48291037", ticketUrl: "https://app.test/t/abc",
};
const T = { subject: "Hi {name}: {event}", body: "Your registration for {event} is confirmed.\n\n{code}\n\nShow this code." };

assert.equal(spaced("48291037"), "4829 1037");
assert.equal(mapsUrl("Eko Hotel", "Victoria Island, Lagos"), "https://www.google.com/maps/search/?api=1&query=Eko%20Hotel%2C%20Victoria%20Island%2C%20Lagos");
assert.equal(mapsUrl("", ""), "");

const c = render({ ...base, kind: "confirmation", template: T });
assert.equal(c.subject, "Hi Ada: Lagos <Fest>");
assert.ok(c.html.includes("Lagos &lt;Fest&gt;") && !c.html.includes("<Fest>"), "escapes html");
assert.ok(c.html.includes("4829 1037") && c.html.includes("google.com/maps/search") && c.html.includes("https://app.test/t/abc"));
assert.ok(c.text.includes("Google Maps:"));

// organizer removed {code}: still included
const nocode = render({ ...base, kind: "reminder", template: { subject: "s", body: "See you soon." } });
assert.ok(nocode.html.includes("4829 1037"));

// check-in thanks: no location, no code, no ticket button
const ci = render({ ...base, kind: "checkin", template: { subject: "Thanks {name}", body: "Thanks for coming, {name}! {code}" } });
assert.ok(!ci.html.includes("google.com") && !ci.html.includes("4829") && !ci.html.includes("Location") && !ci.html.includes("View your ticket"));
assert.ok(!ci.text.includes("Maps"));

// no venue: no map block
const nm = render({ ...base, event: { ...base.event, venue: "", address: "" }, kind: "confirmation", template: T });
assert.ok(!nm.html.includes("Open in Google Maps"));
console.log("render tests ok");