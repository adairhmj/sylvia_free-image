

1. 创建D1数据库 如图

<img src="./img/D1_1.png"   height="50%" width="50%"/>
<img src="./img/d10.png"   height="50%" width="50%"/>

2. 执行sql命令创建表（在控制台输入框粘贴下面语句执行即可）
```sql
CREATE TABLE IF NOT EXISTS tgimglog (
	`id` integer PRIMARY KEY NOT NULL,
    `url` text,
    `referer` text,
	`ip` varchar(255),
	`time` DATE
);
CREATE TABLE IF NOT EXISTS imginfo (
	`id` integer PRIMARY KEY NOT NULL,
    `url` text,
    `referer` text,
	`ip` varchar(255),
	`rating` text,
	`total` integer,
	`time` DATE
);
```

<img src="./img/d3.png"   height="50%" width="50%"/>
<img src="./img/d4.png"   height="50%" width="50%"/>
<img src="./img/d5.png"   height="50%" width="50%"/>

3. 选择部署完成`telegraph-Image`项目，前往后台依次点击`设置`->`函数`->`D1 数据库绑定`->`编辑绑定`->`变量名称填写`：`IMG` 命名空间 选择你提前创建好的D1 数据库绑定。初始化 SQL 只创建不存在的表，不要在生产环境使用会删除表的语句。

4. 配置`Cloudflare R2`,前往后台依次点击`设置`->`函数`->`R2 存储桶绑定`->`编辑绑定`->`变量名称填写`：`IMGRS` 命名空间 选择你提前创建好的R2 存储桶绑定。绑定生效后，首页会优先显示 R2 上传接口。

<img src="./img/d6.png"   height="50%" width="50%"/>

5. 后台管理页面新增登录验证功能，默认也是关闭的，如需开启请部署完成后前往后台依次点击`设置`->`环境变量`->`为生产环境定义变量`->`编辑变量` 添加如下表格所示的变量即可开启登录验证

*[鉴黄api部署](https://github.com/x-dr/nsfwjs-api)*

> `ModerateContentApiKey` 请前往 [https://moderatecontent.com/] (https://moderatecontent.com/)注册免费获取API key


| 变量名称      | 值 | type |
| ----------- | ----------- | ----------- |
|PROXYALLIMG  | 反向代理所有图片（默认为false）| boolean |
|BASIC_USER   | <后台管理页面登录用户名称>| string |
|BASIC_PASS   | <后台管理页面登录用户密码>| string |
|ENABLE_AUTH_API   | 是否开启tg channel访客验证 （默认为false）| boolean |
|REGULAR_PASS | <普通用户 （tg channel访客验证）>| string |
|REGULAR_PASS   | <普通用户密码>| string |
|ModerateContentApiKey   | <审查图像内容的API key>| string |
|RATINGAPI     | <[自建的鉴黄api](https://github.com/x-dr/nsfwjs-api) >| string |
|CUSTOM_DOMAIN | https://your-custom-domain.com (自定义加速域名) | string |
|TG_BOT_TOKEN  | 123468:AAxxxGKrn5 (从 [@BotFather](https://t.me/BotFather)) |string |
|TG_CHAT_ID   | -1234567 (频道的ID,TG Bot要是该频道或群组的管理员) |string |
|SECRET   | NextAuth 会话签名密钥；请配置为随机、私密的值 |string |

> TG_BOT_TOKEN

<a href="https://img.131213.xyz/api/file/02735b83dbdcf5fe31a45.png" target="_blank"><img src="https://img.131213.xyz/api/file/02735b83dbdcf5fe31a45.png" height="50%" width="50%"></a>

> 获取ID机器人 [@VersaToolsBot](https://t.me/VersaToolsBot)

> `TG_CHAT_ID`为目标对话的唯一标`ID`或目标频道的用户名（eg: @channelusername），当目标对话为个人或私有频道是只能是`ID`,当为公开频道或群组是可以为目标频道的用户名（eg: `@channelusername`）


> 优先级 `RATINGAPI` > `ModerateContentApiKey`

后台入口为 `/admin`（登录页 `/login`），账号密码由 Cloudflare 环境变量 `BASIC_USER` 和 `BASIC_PASS` 设置；项目没有默认管理员账号。忘记密码时，在 Cloudflare 更新这两个变量并重新部署。

首页只列出已配置的 R2/TG_Channel 接口。上传接口发生网络错误、未找到或服务端错误时，会在当前页面暂时隐藏该接口；刷新页面会重新检测。R2 是建议的长期存储选项，具体免费额度以 Cloudflare 当前套餐为准。

使用 R2 上传时，静态 PNG 会在浏览器端通过 Oxipng 尝试无损优化；只有优化后文件更小时才上传优化版，优化失败或文件变大时会保留原图。其他格式和上传接口不做压缩。

> `RATINGAPI`的格式 `https://xxx.xxx/rating`

<img src="./img/fun.png"   height="50%" width="50%"/>



6. 返回最新部署完成`telegraph-Image`项目后台点击`重试部署` 使环境变量生效
<img src="./img/d1end.png"   height="50%" width="50%"/>

## 返回最新部署完成`telegraph-Image`项目后台点击`重试部署` 使环境变量生效
<img src="./img/d1end.png"   height="50%" width="50%"/>

