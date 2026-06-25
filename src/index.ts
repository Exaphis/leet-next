interface LeetCodeTodayResponse {
	data?: {
		todayRecord?: Array<{
			question?: {
				titleSlug?: string;
			};
		}>;
	};
}

const LEETCODE_CN_GRAPHQL_URL = "https://leetcode.cn/graphql/";
const LEETCODE_COM_PROBLEMS_URL = "https://leetcode.com/problems/";

async function getDailyProblemSlug(): Promise<string> {
	const response = await fetch(LEETCODE_CN_GRAPHQL_URL, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Referer: "https://leetcode.cn/problemset/",
			"User-Agent": "Mozilla/5.0",
		},
		body: JSON.stringify({
			operationName: "questionOfToday",
			variables: {},
			query: `
				query questionOfToday {
					todayRecord {
						question {
							titleSlug
						}
					}
				}
			`,
		}),
	});

	if (!response.ok) {
		throw new Error(`LeetCode.cn returned ${response.status}`);
	}

	const payload = (await response.json()) as LeetCodeTodayResponse;
	const slug = payload.data?.todayRecord?.[0]?.question?.titleSlug;

	if (!slug) {
		throw new Error("LeetCode.cn response did not include today's problem slug");
	}

	return slug;
}

export default {
	async fetch(): Promise<Response> {
		try {
			const slug = await getDailyProblemSlug();
			return Response.redirect(`${LEETCODE_COM_PROBLEMS_URL}${slug}/`, 302);
		} catch (error) {
			console.error(error);
			return new Response("Unable to find today's LeetCode problem.", {
				status: 502,
			});
		}
	},
} satisfies ExportedHandler<Env>;
