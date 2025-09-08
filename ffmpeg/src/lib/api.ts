import type { Context } from "hono";

export const readBody = async <T = any>(context: Context): Promise<T> => {
	let data: any = {};

	const contentType = context.req.header("content-type") || "";

	if (contentType.includes("application/json")) data = await context.req.json();
	else if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
		const formData = await context.req.parseBody({ all: true });
		data = formData;
	} else if (contentType.includes("text/html") || contentType.includes("text/plain")) data = await context.req.text();

	return data;
};

export const fail = (message: string) => {
	return new Response(
		JSON.stringify({
			msg: message,
		}),
		{
			status: 400,
			headers: { "Content-Type": "application/json" },
		}
	);
};
