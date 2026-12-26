export const runtime = 'edge';
import { getRequestContext } from '@cloudflare/next-on-pages';



const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400', // 24 hours
  'Content-Type': 'application/json'
};

export async function POST(request) {
  const { env, cf, ctx } = getRequestContext();


  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
  const clientIp = ip ? ip.split(',')[0].trim() : 'IP not found';
  const Referer = request.headers.get('Referer') || "Referer";

  const req_url = new URL(request.url);
  
  const customDomain = env.CUSTOM_DOMAIN || req_url.origin;


  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400', // 24小时
      },
    });
  }

  try {
    const res = await fetch('https://telegra.ph/upload?source=bugtracker', {
      method: request.method,
      headers: {
        'Content-Type': request.headers.get('content-type') || 'application/octet-stream',
      },
      body: request.body,
    });

    if (!res.ok) {
      throw new Error(`Telegraph upload failed (${res.status})`);
    }

    const resdata = await res.json();
    const src = Array.isArray(resdata) ? resdata[0]?.src : resdata?.src;
    if (typeof src !== 'string' || !src.startsWith('/file/')) {
      throw new Error('Telegraph returned an invalid upload response');
    }

    const data = {
      url: new URL(src, `${customDomain.replace(/\/+$/, '')}/`).toString(),
      code: 200,
      name: src,
    };



    if (!env.IMG) {
      return Response.json({
        ...data,
        msg: "1"
      }, {
        status: 200,
        headers: corsHeaders,
      })
    } else {
      const rating_index = await getRating(env, src);
      const nowTime = await get_nowTime();
      await insertImageData(env.IMG, src, Referer, clientIp, rating_index, nowTime);

      return Response.json({
        ...data,
        msg: "2",
        Referer,
        clientIp,
        rating_index,
        nowTime,
      }, {
        status: 200,
        headers: corsHeaders,
      })


    }


  } catch (error) {
    // console.log(error);
    return Response.json({
      status: 500,
      message: ` ${error.message}`,
      success: false
    }
      , {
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
      const res = await fetch(`${ratingApi}url=https://telegra.ph${url}`);
      const data = await res.json();
      const rating_index = data.hasOwnProperty('rating_index') ? data.rating_index : -1;

      return rating_index;
    } else {
      return 0
    }


  } catch (error) {
    console.error('Image moderation request failed:', error);
    return -1
  }
}

