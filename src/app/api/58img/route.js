export const runtime = 'edge';
import { getRequestContext } from '@cloudflare/next-on-pages';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400', // 24 hours
  'Content-Type': 'application/json'
};

/**
 * 
 * 接口来自：https://github.com/BlueSkyXN/WorkerJS_CloudFlare_ImageBed/blob/main/cloudflare-worker-js-api/API_IMG_58img.js
 * 
 * 
 */


export async function POST(request) {
  const { env, cf, ctx } = getRequestContext();
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
  const clientIp = ip ? ip.split(',')[0].trim() : 'IP not found';
  const Referer = request.headers.get('Referer') || "Referer";

  try {
    const formData = await request.formData();
    const imageFile = formData.get('file');
    if (!imageFile || typeof imageFile === 'string' || imageFile.size === 0) {
      return Response.json({ message: '请选择有效图片文件' }, { status: 400, headers: corsHeaders });
    }

    const base64EncodedData = bufferToBase64(await imageFile.arrayBuffer());
    const payload = {
      "Pic-Size": "0*0",
      "Pic-Encoding": "base64",
      "Pic-Path": "/nowater/webim/big/",
      "Pic-Data": base64EncodedData
    };

    const res = await fetch('https://upload.58cdn.com.cn/json/nowater/webim/big/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = (await res.text()).trim();
    if (!res.ok || !result || result.startsWith('<') || result.startsWith('{') || /^(error|fail|invalid)\b/i.test(result)) {
      throw new Error(`58img upload failed (${res.status})`);
    }

    const random_number = Math.floor(Math.random() * 8) + 1;
    const finalUrl = `https://pic${random_number}.58cdn.com.cn/nowater/webim/big/${result}`;
    const data = {
      "url": finalUrl,
      "code": 200,
      "name": result
    }

    try {
      if (env.IMG) {
        const nowTime = await get_nowTime()
        await insertImageData(env.IMG, finalUrl, Referer, clientIp, 7, nowTime);
      }
    } catch (error) {
      console.error('Failed to record uploaded image:', error);
    }


    return Response.json(data, {
      status: 200,
      headers: corsHeaders,
    }

    )


  } catch (error) {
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

// ArrayBuffer 转 Base64
function bufferToBase64(buf) {
  var binary = '';
  var bytes = new Uint8Array(buf);
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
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