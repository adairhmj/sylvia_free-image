export const runtime = 'edge';
import { getRequestContext } from '@cloudflare/next-on-pages';

const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers': 'Content-Type',
	'Access-Control-Max-Age': '86400',
	'Content-Type': 'application/json'
};



export async function POST(request) {
	const { env, cf, ctx } = getRequestContext();

	if (!env.IMGRS) {
		return Response.json({
			status: 500,
			message: `IMGRS is not Set`,
			success: false
		}, {
			status: 500,
			headers: corsHeaders,
		})
	}

	const req_url = new URL(request.url);

	const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
	const clientIp = ip ? ip.split(',')[0].trim() : 'IP not found';
	const Referer = request.headers.get('Referer') || "Referer";

	try {
		const formData = await request.formData();
		const file = formData.get('file');
		if (!file || typeof file === 'string' || file.size === 0) {
			return Response.json({ message: '请选择有效文件' }, { status: 400, headers: corsHeaders });
		}

		const extension = file.name.includes('.')
			? file.name.split('.').pop().replace(/[^a-zA-Z0-9]/g, '').slice(0, 10)
			: '';
		const filename = `${crypto.randomUUID()}${extension ? `.${extension}` : ''}`;
		await env.IMGRS.put(filename, file, {
			httpMetadata: { contentType: file.type || 'application/octet-stream' }
		});


		const data = {
			"url": `${req_url.origin}/api/rfile/${encodeURIComponent(filename)}`,
			"code": 200,
			"name": filename
		}

		if (!env.IMG) {
			data.env_img = "null"
			return Response.json({
				...data,
				msg: "1"
			}, {
				status: 200,
				headers: corsHeaders,
			})
		} else {
			const rating_index = await getRating(env, data.url);
			const nowTime = await get_nowTime();
			await insertImageData(env.IMG, `/rfile/${filename}`, Referer, clientIp, rating_index, nowTime);

			return Response.json({
				...data,
				msg: "2",
				Referer,
				clientIp,
				rating_index,
				nowTime
			}, {
				status: 200,
				headers: corsHeaders,
			})
		}




	} catch (error) {
		return Response.json({
			status: 500,
			message: ` ${error.message}`,
			success: false
		}, {
			status: 500,
			headers: corsHeaders,
		})
	}

}






async function insertImageData(env, src, referer, ip, rating, time) {
	try {
		await env.prepare(
			'INSERT INTO imginfo (url, referer, ip, rating, total, time) VALUES (?, ?, ?, ?, 1, ?)'
		).bind(src, referer, ip, rating, time).run();
	} catch (error) {
		console.error('Failed to record uploaded image:', error);
	};
}



async function get_nowTime() {
	const options = {
		timeZone: 'Asia/Shanghai',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		hour12: false,
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit'
	};
	const timedata = new Date();
	const formattedDate = new Intl.DateTimeFormat('zh-CN', options).format(timedata);

	return formattedDate

}



async function getRating(env, url) {

	try {
		const apikey = env.ModerateContentApiKey
		const ModerateContentUrl = apikey ? `https://api.moderatecontent.com/moderate/?key=${apikey}&` : ""

		const ratingApi = env.RATINGAPI ? `${env.RATINGAPI}?` : ModerateContentUrl;

		if (ratingApi) {
			const res = await fetch(`${ratingApi}url=${url}`);
			const data = await res.json();
			const rating_index = data.hasOwnProperty('rating_index') ? data.rating_index : -1;

			// return data;
			return rating_index;
		} else {
			return 0
		}


	} catch (error) {
		console.error('Image moderation request failed:', error);
		return -1
	}
}
