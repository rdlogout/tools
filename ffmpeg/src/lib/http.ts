import { safeWrapper } from "./helper";

export const fetchData = async <T>(url: string, options?: RequestInit): Promise<[Error | null, T | null]> => {
	return safeWrapper(async () => {
		const response = await fetch(url, options);
		const contentType = response.headers.get("content-type");
		if (contentType?.includes("application/json")) {
			return (await response.json()) as T;
		}
		return (await response.text()) as T;
	});
};

type PostDataProps = {
	body: any;
	method?: "POST" | "GET" | "DELETE" | "PUT";
	url: string;
	headers?: any;
};

type PostDataResponse<T> = T & { status: number; success: boolean };

export const postData = async <T>({ method = "POST", body, url, headers = {} }: PostDataProps): Promise<[Error | null, PostDataResponse<T> | null]> => {
	const isFormData = body instanceof FormData;
	const bodyData = isFormData ? body : JSON.stringify(body);
	if (!isFormData) headers["Content-Type"] = "application/json";

	return safeWrapper<PostDataResponse<T>>(() =>
		fetch(url, {
			method: method,
			body: bodyData,
			headers: headers,
		}).then(async (res) => {
			const contentType = res.headers.get("content-type");
			const data = contentType?.includes("application/json") ? await res.json() : await res.text();
			return Object.assign({}, data, { status: res.status, success: res.status === 200 }) as PostDataResponse<T>;
		})
	);
};
