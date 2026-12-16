"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const render_1 = require("./render");
const base = {
    event: { name: "Lagos <Fest>", venue: "Eko Hotel", address: "Victoria Island, Lagos", when: "14 Feb 2027, 6:00 pm" },
    guestName: "Ada", code: "48291037", ticketUrl: "https://app.test/t/abc",
};
const T = { subject: "Hi {name}: {event}", body: "Your registration for {event} is confirmed.\n\n{code}\n\nShow this code." };
strict_1.default.equal((0, render_1.spaced)("48291037"), "4829 1037");
strict_1.default.equal((0, render_1.mapsUrl)("Eko Hotel", "Victoria Island, Lagos"), "https://www.google.com/maps/search/?api=1&query=Eko%20Hotel%2C%20Victoria%20Island%2C%20Lagos");
strict_1.default.equal((0, render_1.mapsUrl)("", ""), "");
const c = (0, render_1.render)({ ...base, kind: "confirmation", template: T });
strict_1.default.equal(c.subject, "Hi Ada: Lagos <Fest>");
strict_1.default.ok(c.html.includes("Lagos &lt;Fest&gt;") && !c.html.includes("<Fest>"), "escapes html");
strict_1.default.ok(c.html.includes("4829 1037") && c.html.includes("google.com/maps/search") && c.html.includes("https://app.test/t/abc"));
strict_1.default.ok(c.text.includes("Google Maps:"));
// organizer removed {code}: still included
const nocode = (0, render_1.render)({ ...base, kind: "reminder", template: { subject: "s", body: "See you soon." } });
strict_1.default.ok(nocode.html.includes("4829 1037"));
// check-in thanks: no location, no code, no ticket button
const ci = (0, render_1.render)({ ...base, kind: "checkin", template: { subject: "Thanks {name}", body: "Thanks for coming, {name}! {code}" } });
strict_1.default.ok(!ci.html.includes("google.com") && !ci.html.includes("4829") && !ci.html.includes("Location") && !ci.html.includes("View your ticket"));
strict_1.default.ok(!ci.text.includes("Maps"));
// no venue: no map block
const nm = (0, render_1.render)({ ...base, event: { ...base.event, venue: "", address: "" }, kind: "confirmation", template: T });
strict_1.default.ok(!nm.html.includes("Open in Google Maps"));
console.log("render tests ok");
