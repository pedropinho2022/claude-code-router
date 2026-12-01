import assert from "node:assert/strict";
import test from "node:test";
import {
  withoutAnthropicClientIdentity,
  withoutAnthropicClientIdentityText
} from "@ccr/core/gateway/core-runtime/local-agent-auth-provider-hook.ts";

test("Antigravity system instruction drops the Anthropic billing header and client identity", () => {
  const body = {
    contents: [{ parts: [{ text: "You are Claude Code in the user turn stays." }], role: "user" }],
    systemInstruction: {
      parts: [
        { text: "x-anthropic-billing-header: cc_version=2.1.0; cc_entrypoint=cli;" },
        { text: "You are Claude Code, Anthropic's official CLI for Claude.\nBe brief." },
        { text: "You are a Claude agent, built on Anthropic's Claude Agent SDK." },
        { text: "Keep this." }
      ],
      role: "user"
    }
  };

  const result = withoutAnthropicClientIdentity(body);

  assert.deepEqual(result.systemInstruction.parts.map((part) => part.text), [
    "You are a coding agent.\nBe brief.",
    "You are a coding agent.",
    "Keep this."
  ]);
  assert.equal(result.contents, body.contents);
  assert.equal(body.systemInstruction.parts.length, 4);
});

test("Antigravity identity rewrite keeps nearby phrases and handles inline billing lines", () => {
  assert.equal(withoutAnthropicClientIdentityText("I am Claude Code. You are Claude."), "I am Claude Code. You are Claude.");
  assert.equal(withoutAnthropicClientIdentityText("a\nx-anthropic-billing-header: x\nb"), "a\nb");
  assert.equal(withoutAnthropicClientIdentityText("Hi. You are Claude Code. Go"), "Hi. You are a coding agent. Go");
});

test("Antigravity body without a system instruction is returned unchanged", () => {
  const body = { contents: [] };
  assert.equal(withoutAnthropicClientIdentity(body), body);
  const plain = { systemInstruction: { parts: [{ text: "You are a helpful assistant." }] } };
  assert.equal(withoutAnthropicClientIdentity(plain), plain);
});
