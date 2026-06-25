import { env, createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

const todayResponse = {
	data: {
		todayRecord: [
			{
				question: {
					titleSlug: "two-sum",
				},
			},
		],
	},
};

describe("LeetCode daily redirect worker", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("redirects to the .com problem URL using the daily slug from leetcode.cn", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => Response.json(todayResponse)),
		);

		const request = new IncomingRequest("http://example.com");
		const ctx = createExecutionContext();
		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);

		expect(response.status).toBe(302);
		expect(response.headers.get("Location")).toBe(
			"https://leetcode.com/problems/two-sum/",
		);
	});

	it("returns 502 when leetcode.cn cannot be queried", async () => {
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 500 })));

		const request = new IncomingRequest("http://example.com");
		const ctx = createExecutionContext();
		const response = await worker.fetch(request, env, ctx);
		await waitOnExecutionContext(ctx);

		expect(response.status).toBe(502);
		expect(await response.text()).toBe("Unable to find today's LeetCode problem.");
	});
});
